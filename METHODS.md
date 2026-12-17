# Reading the archive

[Interactive reader](https://devanwaltonai-blip.github.io/education-faculty-archive/) · [Annual counts](coverage.csv) · [Citation](CITATION.cff)

## Collection

Each row is a U.S. or likely U.S. recruitment notice or a relevant excerpt. Researchers can examine stated qualifications, assigned work, conditions of employment, applicant preferences and the language of hiring. Collections were assembled through targeted historical searches. A role label may summarize the advertisement. Do not treat the label as a quotation.

The collection draws on vacancy lists, association newsletters, newspaper classifieds, university bulletins, mailing lists, blogs, archived job pages and other sources. Earlier searches used historical job titles, school types, trustee solicitations and appointment examinations. Examples include [Library of Congress newspapers](https://www.loc.gov/resource/sn83030313/1879-09-18/ed-1/?sp=1), [American Psychologist on Internet Archive](https://archive.org/details/sim_american-psychologist_1951-11_6_11/page/n111/mode/1up), [MLA lists](https://www.mla.org/content/download/10454/233933#page=39) and [NCFR issues preserved by the Wayback Machine](https://web.archive.org/web/20240513042009/https://history.ncfr.org/wp-content/uploads/2013/01/1963-03-NCFR-Newsletter.pdf#page=3). Search, extraction, transcription review and coding involved AI-assisted workflows. This release does not establish independent human validation or inter-rater reliability.

## Sample boundaries

- **1879–1916** · ECX001, ECX002, ECX003 and ENX001 concern normal schools. ECX001 is for teaching methods. ECX002 and ECX003 cover science and music taught at teacher-training institutions. ENX001 groups seven vacancies. None establishes collegiate academic rank. Exclude these four for a university-only analysis.
- **1947–51** · Eighteen notices drawn from *American Psychologist* include clinical training, reading, measurement and child development. In [June 1952, p. 203](https://archive.org/details/sim_american-psychologist_1952-06_7_6/page/n32/mode/1up) the journal explained that vacancies had moved to a separate employment bulletin. No notices were recovered for 1952–62.
- **1960s onward** · Sources and notice lengths vary sharply. The MLA supplies 145 of the 192 records before 1970. Use comparable sources, disciplines, ranks and formats before interpreting differences in frequency.
- Institution names can be absent or abbreviated. For instance, ECX003, ENX001, ESX001, ESX002 and ESX004 lack specific employers. U.S. context is inferred in some cases. The location of a recruiting agency may differ from that of the job.
- Scope includes contingent vacancies, extension work, professional training, administration and faculty-status library roles where they connect to education. Review individual duties to define a narrower faculty sample. Archived advertisements do not establish appointments or candidate beliefs.

Dates represent the best available period shown in each source. A mailing-list date, issue date, post date, opening date and archive capture measure different events. For example, ELX055–ELX066 follow the [printed November 1970 date](https://www.mla.org/content/download/10468/234017#page=2) despite the index date of 1971. Dates can have year, month or day precision. Sorting puts less precise dates first within a shared period.

Source text can be partial, transcribed or machine-read. Line breaks, punctuation and typography may be normalized. The 1916 text contains an unresolved OCR word. Verify quotations against the source. Reprints were collapsed where identified. Repeated searches or altered ads may remain. Farmville's June 26, 1889 advertisement also appeared July 3 and 10 and is counted once. ECX001–003 include clipping images from the linked Library of Congress scans. The rest of the archive links to sources. Some links lead to collection pages or may cease to work.

## Data dictionary

CSV uses UTF-8 with a byte order mark. JSON Lines stores one object per line. The notices files preserve dates, IDs and flags as strings. An empty field means the value was unavailable or the variable was not coded.

| Fields | Meaning |
| --- | --- |
| `id` | Unique record key. Keep the full alphanumeric string. |
| `date`, `year`, `date_basis` | Source date at the available precision, four-digit year and how the date was determined. |
| `institution`, `role` | Employer label and descriptive role label. Names have not been reconciled across institutional changes. |
| `text`, `text_sha256` | Public wording and SHA-256 of that exact UTF-8 string, without an added line ending. |
| `source`, `source_url`, `retrieval_url` | Source label, preferred page or collection link and address of the retrieved object. |
| `source_sha256` | Digest of the source object at collection. Upstream files can change. |
| `known_bundle` | 1 when the notice groups openings, otherwise 0. A zero says only that a bundle was not identified. |
| `review_note`, `origin` | Source locator, caveats or selection note where available, and collection batch. |
| `mailbox`, `message_number`, `message_sha256` | Mailing-list locator and digest of the archived message where available. |
| `wayback_capture`, `original_url` | Preservation date and preserved address for Wayback records. |
| `historical_study` | Flag for membership in an earlier study selection. Filter chronological periods using year. |
| `unit`, `unit_evidence`, `rank`, `track` | Organizational unit, evidence phrase, rank and appointment type for selected records. |
| `field`, `scope`, `field_evidence` | Primary field, education relevance and literal supporting phrase for 974 records. |
| `public_edit` | 1 when public preparation applied an additional contact mask or removed a leading punctuation divider from the archived text. Earlier extracts can already contain redactions. |

**Focus** covers an explicit education post or duty (584). **Option** indicates that education is one of several possible specialties or preferences (181). **Allied** covers related roles (209). The 2,093 unclassified rows should stay separate from the three labels. A field filter excludes records without field codes.

## Publication comparison

The [comparison file](publication.csv) includes all 60 recovered records with source MLA, field English education, scope Focus, years 1966 through 1970 and no known bundle. These span 50 employer labels. The coding searches whitespace-normalized text for “pub.” followed by “desired” or “required”, allowing the parenthetical “books & articles”. It retains the rank qualifier in ELX047. The remaining excerpts were checked for alternate publication wording. “Neither phrase” leaves the underlying expectation unknown. Use this as an illustration of printed standards within a specific editorial format.

| Year | Desired | Required | Neither | Total |
| --- | ---: | ---: | ---: | ---: |
| 1966 | 2 | 0 | 3 | 5 |
| 1967 | 2 | 1 | 0 | 3 |
| 1968 | 16 | 0 | 5 | 21 |
| 1969 | 10 | 1 | 6 | 17 |
| 1970 | 8 | 2 | 4 | 14 |
| Total | 38 | 4 | 18 | 60 |

The [passages file](passages.csv) provides 27 purposively selected illustrations. Excerpt offsets in both tables begin at zero after collapsing whitespace. Distinguish prior publication, assigned research, student supervision and research support. Distinguish candidate requirements, subject expertise, encouragement to apply and employer statements. The data do not assign ideological scores.

## Public release and rights

This edition removes raw email message IDs and subject lines and masks recognizable email, phone and handle patterns in the notice text. Professional names, addresses and historical language may remain. No complete mailbox or raw evidence bundle is included. Some sources contain outdated or discriminatory selection language. Use the texts in historical context and avoid contacting individuals using historical advertisements.

Original third-party materials retain their existing rights. No blanket permission to republish advertisements or source images is implied. For corrections, flag the record ID and a public source link through the [issue tracker](https://github.com/devanwaltonai-blip/education-faculty-archive/issues).
