"""Offline tests for the Wie Lab PubMed importer."""
import json
from pathlib import Path
from contextlib import redirect_stdout
from io import BytesIO, StringIO
import tempfile
import unittest
from unittest.mock import patch
from xml.etree import ElementTree as ET

import sync_pubmed as sync


def article(pmid="90000001", title="Lysosomal Ca<sup>2+</sup> signaling.", *,
            kind="Journal Article", ref="", given="Jinhong", orcid="",
            doi="10.1234/TEST", volume="12", issue="3", pages="10-15"):
    return ET.fromstring(f"""<PubmedArticle><MedlineCitation><PMID>{pmid}</PMID>
      <Article><Journal><JournalIssue><Volume>{volume}</Volume><Issue>{issue}</Issue>
      <PubDate><Year>2027</Year></PubDate></JournalIssue><Title>Test Journal</Title></Journal>
      <ArticleTitle>{title}</ArticleTitle><Pagination><MedlinePgn>{pages}</MedlinePgn></Pagination>
      <AuthorList><Author><LastName>Wie</LastName><ForeName>{given}</ForeName><Initials>J</Initials>
      <Identifier Source="ORCID">{orcid}</Identifier></Author>
      <Author><CollectiveName>Study Group</CollectiveName></Author></AuthorList>
      <PublicationTypeList><PublicationType>{kind}</PublicationType></PublicationTypeList>
      </Article><CommentsCorrectionsList><CommentsCorrections RefType="{ref}"/>
      </CommentsCorrectionsList></MedlineCitation><PubmedData><ArticleIdList>
      <ArticleId IdType="doi">{doi}</ArticleId></ArticleIdList></PubmedData></PubmedArticle>""")


def read_archive(path):
    data = path.read_text(encoding="utf-8").split("window.WIE_PAPERS = ")[1]
    return json.loads(data.strip().removesuffix(";"))


class PubMedTests(unittest.TestCase):
    def setUp(self):
        self.papers = read_archive(sync.ARCHIVE)
        self.originals = [p for p in self.papers if not p.get("auto")]
        output = redirect_stdout(StringIO())
        output.__enter__()
        self.addCleanup(output.__exit__, None, None, None)

    def test_notices_excluded_originals_preserved(self):
        rows = {
            "33790472": article("33790472", "Author Correction: A growth-factor-activated lysosomal K+ channel"),
            "38851942": article("38851942", "Corrigendum to receptor-specific contributions"),
            "33505021": article("33505021", ref="ErratumIn"),
            "37394095": article("37394095", ref="ErratumIn"),
        }
        result = sync.merge(self.originals, rows)
        self.assertEqual(result, self.originals)
        self.assertTrue({"33505021", "37394095"}.issubset({p["pmid"] for p in result}))
        self.assertFalse(any("correction" in p for p in result))

    def test_filter_sources_and_real_titles(self):
        for title in ("Publisher Correction: X", "Correction to: X", "[Erratum]", "Corrigendum: X"):
            self.assertTrue(sync.is_notice(article(title=title)))
        self.assertTrue(sync.is_notice(article(kind="Published Erratum")))
        self.assertTrue(sync.is_notice(article(ref="ErratumFor")))
        self.assertFalse(sync.is_notice(article(ref="ErratumIn")))
        self.assertFalse(sync.is_notice(article(title="Correction of a calcium signaling defect.")))

    def test_author_identity(self):
        self.assertIsNone(sync.record("1", article(given="J")))
        self.assertIsNone(sync.record("1", article(given="John")))
        self.assertIsNone(sync.record("1", article(orcid="0000-0000-0000-0000")))
        self.assertTrue(sync.record("1", article(given="J", orcid="https://orcid.org/" + sync.ORCID)))
        self.assertTrue(sync.record("1", article(given="Jin-Hong")))

    def test_add_update_and_deduplicate(self):
        new = sync.merge(self.originals, {"90000001": article(volume="", issue="", pages="", doi="")})
        self.assertEqual(new[0]["details"], "")
        self.assertEqual(new[0]["doi"], "")
        data = {"90000001": article(), "90000002": article("90000002", doi="10.1234/test")}
        updated = sync.merge(new, data)
        self.assertEqual(len(updated), len(self.originals) + 1)
        self.assertEqual(updated[0]["title"], "Lysosomal Ca²⁺ signaling")
        self.assertEqual(updated[0]["authors"], "Wie J, Study Group")
        self.assertEqual(updated[0]["topic"], "organelle")
        self.assertEqual(updated[0]["details"], "12(3), 10–15")
        self.assertEqual(updated, sync.merge(updated, data))
        self.assertEqual(sync.merge(updated, {"90000001": article(kind="Published Erratum")}), self.originals)

    def test_empty_and_incomplete_fetch(self):
        for response in ({"count": 0, "idlist": []}, {"count": 2, "idlist": ["1"]}):
            with patch.object(sync, "request", return_value=response), self.assertRaises(ValueError):
                sync.fetch_articles()
        with patch.object(sync, "request", side_effect=[
            {"count": "1", "idlist": ["1"]}, ET.fromstring("<PubmedArticleSet/>")
        ]), self.assertRaises(ValueError):
            sync.fetch_articles()

    def test_esearch_efetch_retry_and_ion_markup(self):
        search = b'{"esearchresult":{"count":"1","idlist":["90000001"]}}'
        result = ET.Element("PubmedArticleSet")
        result.append(article(title="Ca<sup>2+</sup> release in <i>H</i><sub>2</sub>O."))
        with patch.object(sync.time, "sleep"), patch.object(
            sync, "urlopen", side_effect=[TimeoutError(), BytesIO(search), BytesIO(ET.tostring(result))]
        ) as request:
            rows = sync.fetch_articles()
        self.assertEqual(request.call_count, 3)
        self.assertIn("esearch.fcgi", request.call_args_list[0].args[0].full_url)
        self.assertIn("efetch.fcgi", request.call_args_list[-1].args[0].full_url)
        self.assertEqual(sync.record("90000001", rows["90000001"])["title"], "Ca²⁺ release in H₂O")

    def test_safe_write(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "papers.js"
            before = sync.ARCHIVE.read_bytes()
            path.write_bytes(before)
            with patch.object(sync, "fetch_articles", return_value={}), self.assertRaises(ValueError):
                sync.sync(path)
            self.assertEqual(path.read_bytes(), before)
            rows = {"33505021": article("33505021"), "90000001": article()}
            with patch.object(sync, "fetch_articles", return_value=rows):
                sync.sync(path, dry_run=True)
                self.assertEqual(path.read_bytes(), before)
                sync.sync(path)
                self.assertEqual(len(read_archive(path)), len(self.papers) + 1)
                snapshot = path.read_bytes()
                sync.sync(path)
                self.assertEqual(path.read_bytes(), snapshot)


if __name__ == "__main__":
    unittest.main()
