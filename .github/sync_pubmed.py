"""Refresh the static Wie Lab archive from PubMed. Python 3.10+, stdlib only."""
from datetime import datetime, timedelta, timezone
from http.client import HTTPException
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
import argparse
import json
import re
import time

ARCHIVE = Path(__file__).resolve().parents[1] / "papers.js"
KST = timezone(timedelta(hours=9))
ORCID = "0000-0002-1095-8867"
# Fetch notices too, so an article later classified as an erratum can be removed.
QUERY = f"Wie, Jinhong[FAU] OR ORCID {ORCID}[AUID]"
EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
NOTICE = re.compile(
    r"""^\s*[\["'‘“(]*\s*(?:(?:author|publisher|editorial|publisher's|authors')\s+)?"""
    r"""(?:(?:errat(?:um|a)|corrigend(?:um|a))\b|(?:corrections?|correction notice)"""
    r"""(?:\s*(?:[:\]().\-–—]|$)|\s+(?:to|for|in)\b))""", re.I
)
TOPICS = {
    "materials": r"bioceramic|biomaterial|calcium phosphate|octacalcium|hydroxyapatite|osteoblast",
    "cancer": r"cancer|tumou?r|carcinoma|oncolog|nanovaccine|chemoresistan|melanoma|leukemia",
    "organelle": r"organelle|lysosom|mitochondri|autophag|mitophag|endoplasmic reticulum|golgi|trpml|tmem175|two-pore channel",
    "neuro": r"neuro|brain|epilep|parkinson|alzheimer|nalcn|unc80|synap|dendrit",
    "channels": r"channel|trp[acmv]|membrane potential|voltage.gated",
}


def request(service, **params):
    query = urlencode(dict(db="pubmed", tool="wie_lab_publications",
                           email="catholicphysiology@gmail.com", **params))
    req = Request(f"{EUTILS}{service}.fcgi?{query}",
                  headers={"User-Agent": "WieLabPublications/1.0 (+https://thewielab.github.io/)"})
    for delay in (0.4, 2, 5, 10):
        time.sleep(delay)
        try:
            with urlopen(req, timeout=30) as response:
                body = response.read()
            if params["retmode"] == "json":
                data = json.loads(body)
                if "esearchresult" not in data:
                    raise ValueError("Missing PubMed search results")
                return data["esearchresult"]
            data = ET.fromstring(body)
            if data.tag != "PubmedArticleSet" or data.find(".//ERROR") is not None:
                raise ValueError("Invalid PubMed record set")
            return data
        except (HTTPException, OSError, ET.ParseError, ValueError):
            if delay == 10:
                raise


def fetch_articles():
    search = request("esearch", retmode="json", term=QUERY, retmax=10000)
    ids = search["idlist"]
    if (not ids or len(set(ids)) != len(ids) or len(ids) != int(search["count"])
            or not all(re.fullmatch(r"[1-9][0-9]*", i) for i in ids)):
        raise ValueError("Empty, incomplete or invalid PubMed search results")
    articles = {}
    for i in range(0, len(ids), 100):
        batch = ids[i:i+100]
        data = request("efetch", retmode="xml", id=",".join(batch))
        rows = {row.findtext("MedlineCitation/PMID"): row for row in data.findall("PubmedArticle")}
        if rows.keys() != set(batch) or len(data) != len(batch):
            raise ValueError("PubMed did not return all requested PMIDs")
        articles.update(rows)
    return articles


def text(node, path):
    item = node.find(path)
    return " ".join("".join(item.itertext()).split()) if item is not None else ""


def article_title(article):
    """Keep inline markup as plain text while preserving common ion notation."""
    title = article.find("ArticleTitle")
    if title is None:
        return ""
    out = [title.text or ""]
    for part in title:
        value = "".join(part.itertext())
        if part.tag in {"sup", "sub"}:
            symbols = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻" if part.tag == "sup" else "₀₁₂₃₄₅₆₇₈₉₊₋₋"
            value = value.translate(str.maketrans("0123456789+-−", symbols))
        out.extend((value, part.tail or ""))
    return " ".join("".join(out).split()).removesuffix(".")


def is_notice(row):
    article = row.find("MedlineCitation/Article")
    types = {p.text.strip().casefold() for p in article.findall("PublicationTypeList/PublicationType") if p.text}
    refs = {p.get("RefType", "").casefold() for p in
            row.findall("MedlineCitation/CommentsCorrectionsList/CommentsCorrections")}
    # ErratumIn belongs to the original publication and must not exclude it.
    return bool(types & {"published erratum", "erratum", "corrigendum", "correction",
                         "corrected and republished article"}
                or refs & {"erratumfor", "correctedandrepublishedfrom"}
                or NOTICE.match(text(article, "ArticleTitle")))


def is_wie(author):
    if author.get("ValidYN") == "N":
        return False
    ids = [i.text.strip().rstrip("/").split("/")[-1] for i in author.findall("Identifier")
           if i.get("Source", "").upper() == "ORCID" and i.text]
    if ids:
        return ORCID in ids
    given = re.sub(r"[\s-]", "", text(author, "ForeName")).casefold()
    return text(author, "LastName").casefold() == "wie" and given == "jinhong"


def author_name(a):
    return text(a, "CollectiveName") or " ".join(filter(None, (
        text(a, "LastName"), text(a, "Initials") or text(a, "ForeName")[:1], text(a, "Suffix"))))


def record(pmid, row):
    a = row.find("MedlineCitation/Article")
    people = a.findall("AuthorList/Author")
    if not any(is_wie(p) for p in people):
        return None
    title = article_title(a)
    journal = text(a, "Journal/Title") or text(a, "Journal/ISOAbbreviation")
    issue_path = "Journal/JournalIssue/"
    date = (text(a, issue_path + "PubDate/Year") or text(a, issue_path + "PubDate/MedlineDate")
            or text(a, "ArticleDate/Year"))
    year = re.search(r"\b(?:19|20)\d{2}\b", date)
    authors = ", ".join(filter(None, map(author_name, people)))
    if not (title and journal and year and authors):
        raise ValueError(f"Missing citation data for PMID {pmid}")
    volume, issue = text(a, issue_path + "Volume"), text(a, issue_path + "Issue")
    pages = text(a, "Pagination/MedlinePgn")
    if not pages:
        pages = "-".join(filter(None, [text(a, "Pagination/StartPage"), text(a, "Pagination/EndPage")]))
    if not pages:
        pii = text(a, "ELocationID[@EIdType='pii']")
        if re.fullmatch(r"e?\d{1,9}", pii):
            pages = pii
    pages = re.sub(r"(?<=\d)-(?=\d)", "–", pages)
    doi = (text(row, "PubmedData/ArticleIdList/ArticleId[@IdType='doi']")
           or text(a, "ELocationID[@EIdType='doi']"))
    doi = re.sub(r"^(?:https?://(?:dx\.)?doi\.org/|doi:\s*)", "", doi, flags=re.I)
    if not re.fullmatch(r"10\.\d{4,9}/\S+", doi):
        doi = ""
    topic = next((name for name, pattern in TOPICS.items() if re.search(pattern, title, re.I)), "other")
    return {
        "year": int(year.group()), "pmid": pmid, "title": title, "journal": journal,
        "details": ", ".join(filter(None, [volume + (f"({issue})" if issue else ""), pages])),
        "authors": authors,
        "doi": doi, "topic": topic, "auto": True,
        "volume": volume, "issue": issue, "pages": pages,
    }


def merge(saved, articles):
    if not saved or len({p["pmid"] for p in saved}) != len(saved):
        raise ValueError("Empty or duplicate local archive")
    result = {p["pmid"]: dict(p) for p in saved}
    for paper in result.values():
        paper.pop("correction", None)
    for pmid, row in articles.items():
        if is_notice(row):
            print(f"Excluded correction: {pmid}")
            result.pop(pmid, None)
            continue
        old = result.get(pmid)
        if old and not old.get("auto"):
            continue  # Keep reviewed journal names, symbols and topics.
        fresh = record(pmid, row)
        if not fresh:
            print(f"Skipped unconfirmed author: {pmid}")
            continue
        if old:
            fresh["topic"] = old["topic"]
            fresh["doi"] = fresh["doi"] or old["doi"]
            if not fresh["details"] and old["details"]:
                for key in ("details", "volume", "issue", "pages"):
                    fresh[key] = old[key]
        if fresh["doi"] and any(p["pmid"] != pmid and p["doi"].casefold() == fresh["doi"].casefold()
                                for p in result.values()):
            print(f"Skipped duplicate DOI: {pmid}")
            continue
        if fresh != old:
            print(f"{'Updated' if old else 'Added'} PMID {pmid}")
        result[pmid] = fresh
    if not result:
        raise ValueError("Refusing to save an empty publication archive")
    return sorted(result.values(), key=lambda p: (p["year"], int(p["pmid"])), reverse=True)


def sync(path, dry_run=False):
    before = path.read_text(encoding="utf-8")
    saved = json.loads(before.split("window.WIE_PAPERS = ", 1)[1].strip().removesuffix(";"))
    rows = fetch_articles()
    if not set(rows).intersection(p["pmid"] for p in saved):
        raise ValueError("Author search did not match the existing archive")
    papers = merge(saved, rows)
    month = datetime.now(KST).strftime("%Y-%m")
    after = ("// Publications by Jinhong Wie and co-authors. Bibliographic records from NCBI PubMed.\n"
             f'window.WIE_PUBMED_MONTH = "{month}";\n'
             "window.WIE_PAPERS = " + json.dumps(papers, ensure_ascii=False, indent=2) + ";\n")
    print(f"PubMed: {len(rows)} records. Archive: {len(saved)} -> {len(papers)} publications.")
    if not dry_run and before != after:
        tmp = path.with_suffix(".js.tmp")
        tmp.write_text(after, encoding="utf-8")
        tmp.replace(path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="Report changes without writing files.")
    sync(ARCHIVE, parser.parse_args().dry_run)
