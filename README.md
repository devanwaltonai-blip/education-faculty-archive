# Education Faculty Archive

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25311865.svg)](https://doi.org/10.5281/zenodo.25311865) &nbsp; [Zenodo dataset](https://zenodo.org/records/25311865) · [Version 1.0.0 release](https://github.com/devanwaltonai-blip/education-faculty-archive/releases/tag/v1.0.0) · [Rights and attribution](LICENSE.md)

**[Search the archive](https://devanwaltonai-blip.github.io/education-faculty-archive/)** · [Download CSV](https://devanwaltonai-blip.github.io/education-faculty-archive/notices.csv) · [JSON Lines](https://devanwaltonai-blip.github.io/education-faculty-archive/notices.jsonl) · [Methods and fields](METHODS.md) · [BibTeX](citation.bib)

How have U.S. colleges described the work of preparing teachers, researching learning and teaching in schools? This collection brings together **3,067 recruitment notices and extracts** across 73 observed years from 1879 through 2026. It covers education, curriculum and instruction, educational psychology, learning sciences and related roles. The collection was compiled by [Devan Walton](https://orcid.org/0009-0009-4905-7976), University at Albany.

## Start with the language

- [1879 · Philadelphia](https://devanwaltonai-blip.github.io/education-faculty-archive/#ECX001) · The Girls’ Normal School required teacher-of-methods applicants to attend an examination.
- [1951 · College of the City of New York](https://devanwaltonai-blip.github.io/education-faculty-archive/#ESX034) · An instructor ad asks for published research and school teaching experience. It also assigns research on teacher preparation.
- [1969 · Western Washington State College](https://devanwaltonai-blip.github.io/education-faculty-archive/#ELX047) · Publication is required specifically at associate rank.

[Read 27 annotated examples](passages.csv) or [review a 60-notice comparison](publication.csv) from 1966–70. Among single-notice English education listings in that comparison, 38 described publication as desired, four as required and 18 used neither phrase. See the [selection rule and caveats](METHODS.md#publication-comparison).

## Use the data

| File | Contents |
| --- | --- |
| [notices.csv](notices.csv) · [notices.jsonl](notices.jsonl) | The same 3,067 records with text, IDs, source links and available coding |
| [coverage.csv](coverage.csv) | Annual counts, including years with zero recovered notices |
| [publication.csv](publication.csv) | Wording, excerpts, ranks and full extracts for the comparison |
| [passages.csv](passages.csv) | Context and interpretations for 27 passages in 25 notices |
| [METHODS.md](METHODS.md) | Sampling, transcription, data dictionary, rights and limitations |
| [CITATION.cff](CITATION.cff) · [citation.bib](citation.bib) | Machine-readable citations |
| [verify.py](verify.py) · [SHA256SUMS.txt](SHA256SUMS.txt) | Offline integrity checks |

Import dates and identifiers as strings. Join on `id`. In a downloaded repository, run `python3 verify.py` to check the data. To run the reader locally, start `python3 -m http.server 8000 --bind 127.0.0.1` in the repository and open <http://127.0.0.1:8000/>.

## Interpret coverage carefully

The four earliest records are normal school advertisements. The earliest university notice dates from 1947. There are 192 records before 1970, 387 from the 1970s and 497 from the 1980s. **Counts measure recovered ads.** A notice can cover multiple openings or renew a search. Source availability, publication format and the specialties sampled change over time. Only 974 notices have field and scope coding. Missing keywords cannot establish the absence of a duty or hiring standard.

## Cite this dataset

Walton, D. (2026). *Education Faculty Archive: U.S. Recruitment Notices, 1879–2026* (Version 1.0.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.25311865

For close readings, also cite the record ID, issue or message date and original source. The original compilation, metadata, annotations and documentation are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Text and scans from third parties retain their existing rights. [Report a correction](https://github.com/devanwaltonai-blip/education-faculty-archive/issues) with the record ID and source page. Please keep personal contact information out of reports.
