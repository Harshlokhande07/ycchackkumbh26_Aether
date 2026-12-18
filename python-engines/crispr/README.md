# CRISPR Safety Designer

## Module overview and scientific purpose

The CRISPR Safety Designer is a Python module for computational SpCas9 guide
candidate generation and mismatch-based screening against reference DNA supplied
by the caller. It reports sequence-derived evidence to support research
candidate prioritization. It does not predict experimental cleavage activity,
validate an intervention, or establish that a guide is safe.

The public entry point is:

```python
analyze_crispr(sequence, reference_sequence=None, config=None)
```

It returns a JSON-serializable dictionary containing status, PAM and guide
counts, guide details, off-target analysis summary, and execution time.

## SpCas9 and NGG PAM

SpCas9 guide targeting requires a protospacer adjacent to a protospacer
adjacent motif (PAM). This module supports SpCas9 with the `NGG` PAM only:
`N` is any valid DNA base, followed by two guanines. The default guide length
is 20 nucleotides.

On the forward strand, the expected arrangement is:

```text
5' - 20-nt protospacer - NGG - 3'
```

The input is also scanned in reverse-complement orientation. A site is accepted
only when the complete protospacer and PAM fit within the input sequence.
Overlapping sites are scanned independently.

## Input validation and FASTA

Target input accepts only A, T, G, and C, case-insensitively. It is uppercased
and whitespace is removed. Empty input and invalid characters (including `N`
and RNA `U`) produce an error. The `sequence` argument is raw DNA sequence,
not FASTA text.

`reference_sequence` accepts plain DNA or FASTA text with multiple records.
Each FASTA record is validated independently. Its identifier is the first
whitespace-delimited token after `>`; each record retains its own coordinate
origin and is never concatenated with another record.

The example files [test_sequence.fasta](./examples/test_sequence.fasta) and
[reference.fasta](./examples/reference.fasta) contain valid FASTA records.
The public function requires the target bases as a DNA string; reference FASTA
contents may be passed as text.

## Guide generation

The engine uses the existing SpCas9/NGG site detector to generate a guide for
each compatible PAM site. It reports the guide sequence and length, PAM,
strand, candidate validity, protospacer and PAM coordinates, and sequence
quality indicators. Guide IDs follow PAM discovery order; the final guide list
may be reordered by the computational priority categories described below.

GC percentage is calculated as:

```text
100 * (number of G bases + number of C bases) / guide length
```

The reported percentage is rounded to two decimal places. Other descriptive
sequence indicators are:

- `longest_homopolymer`: length of the longest contiguous run of one base.
- `homopolymer_runs`: guide-relative intervals for runs of at least four
  identical bases.
- `low_complexity_regions`: merged overlapping 5-base windows containing at
  most two distinct bases.
- `unique_base_fraction`: distinct guide bases divided by guide length.

These are transparent sequence patterns, not validated biological cutoffs.
Invalid target DNA returns an error; candidates are generated only from valid
DNA and compatible NGG PAMs. No on-target efficiency model is implemented, so
`on_target_score` is `null` and `on_target_score_method` is `"Not implemented"`.

## Strand and coordinate conventions

Coordinates refer to the original input or reference record and use
zero-based, half-open intervals internally. Guide and match reports include
zero-based start/end and one-based inclusive start/end fields. `position` is
retained as an alias for `protospacer_position`.

Reverse-strand guides and PAM sequences are reported in 5'-to-3'
guide orientation. Their coordinate intervals are mapped back to the original
forward reference record. For mismatch index `i` (zero-based in the guide) and
protospacer start `s`, the genomic reference position on the reverse strand is:

```text
s + guide_length - 1 - i
```

Mismatch reports contain:

- `guide_position_1based`: position in the guide sequence.
- `reference_position_0based` and `reference_position_1based`: position in the
  forward reference record.
- `guide_base` and `reference_base`: bases compared in guide orientation.
- `reference_genomic_base`: the base at that coordinate on the forward
  reference strand.

Coordinates are record-local; whitespace and FASTA line breaks are not counted.

## Off-target matching

For each guide, the engine compares every in-bounds guide-length window in each
supplied reference record on both strands. This is a sliding-window
Hamming-distance search. Bases are compared in guide orientation, and counting
stops when the configurable `mismatch_threshold` is exceeded (default: 4).
Only windows at or below the threshold are reported.

The adjacent strand-appropriate PAM is checked for each match. PAM-incompatible
sequence matches are retained and labeled `incompatible`; a missing PAM at a
record boundary is also incompatible. This keeps sequence similarity distinct
from PAM compatibility. It does not imply biological activity.

Each match reports the candidate and reference IDs, strand, protospacer and
PAM coordinates, guide-oriented and genomic target sequences, PAM compatibility,
mismatch count, exact mismatch positions/bases, and a computational match
category. Duplicate reports of the same record interval and strand are removed.
The intended location is excluded when its reference record, interval, and
strand can be resolved.

The engine first tries to find the full target sequence uniquely in the
supplied reference, in either orientation. If it is absent or ambiguous, the
caller can specify its location:

```python
{
    "target_reference_id": "chr1",
    "target_start_0based": 1000,
    "target_sequence_strand": "+"
}
```

`target_sequence_strand` describes the orientation of the input `sequence` in
that reference record and defaults to `+` for an explicit mapping. If mapping
cannot be resolved, scanning continues but the summary marks intended-site
exclusion as `unresolved`; the reported matches may then include the intended
locus.

## Risk classification and prioritization

`computational_priority` uses the following documented rules:

- **High computational concern**: at least one additional PAM-compatible
  location has zero or one mismatch within the configured threshold.
- **Caution**: any additional match is reported (including PAM-incompatible
  matches), a configured homopolymer/low-complexity flag is present, or the
  intended target location is unresolved.
- **Higher computational priority**: reference scanning completed, intended
  site exclusion was resolved, no additional matches were found within the
  supplied scope and threshold, and no configured sequence-quality flags were
  found.
- **Unassessed**: reference-based analysis was not performed, such as when
  reference data is missing or invalid. This is not a negative search result.

Every guide includes a `risk_explanation` and structured `risk_evidence`.
Mismatch distribution is described as `single`, `clustered` (at least one
adjacent pair), `dispersed` (multiple non-adjacent positions), or `none`.
Mismatch positions are reported, but distribution is not assigned extra
weight because no validated biological weighting model is implemented.
GC percentage is evidence only; it is not thresholded without a documented
validated cutoff. No numerical biological risk score or ranking weight is
calculated. Ties preserve PAM discovery order.

The legacy `risk_category` field remains available for compatibility. No
category should be interpreted as meaning a guide is completely safe or
experimentally validated.

## Installation and dependencies

Python 3.9 or newer is recommended. The engine itself uses only the Python
standard library. `requirements.txt` pins pytest for running the tests:

```powershell
python -m pip install -r engines/crispr/requirements.txt
```

## Usage

Run this example from the repository root. The input sequence is synthetic;
the reference is read from the included FASTA file.

```python
import json
from pathlib import Path

from engines.crispr import analyze_crispr

sequence = "ATGCATGCATGCATGCATGCAGG"
reference = Path(
    "engines/crispr/examples/reference.fasta"
).read_text(encoding="ascii")

result = analyze_crispr(
    sequence=sequence,
    reference_sequence=reference,
    config={
        "cas_system": "SpCas9",
        "pam_pattern": "NGG",
        "guide_length": 20,
        "mismatch_threshold": 4,
    },
)
print(json.dumps(result, indent=2))
```

The complete output from the engine for this example is saved in
[example_output.json](./examples/example_output.json). It is an actual
computational result for the included synthetic inputs, not an experimental
result.

## Tests

Install the pinned test dependency, then run all module tests from the
repository root:

```powershell
python -m pytest -q engines/crispr/tests
```

## Performance reporting

Results include `execution_time_ms`, the number of reference records examined,
`reference_positions_searched`, potential additional match count, and
`off_target_search_runtime_ms`. A searched position is one guide-length window
on one strand; counts accumulate over guides and records.

For the included 23-base target/reference example, one observed run on Python
3.12.10 reported one guide, 8 strand-oriented windows searched,
`off_target_search_runtime_ms` of 0.044 ms, and total `execution_time_ms` of
0.158 ms. This is one small run, not a benchmark; timings vary by machine and
runtime. Only supplied reference records are searched.

## Scientific limitations

- Only SpCas9 with an NGG PAM is supported.
- Matching is based on substitutions (Hamming distance); insertions, deletions,
  bulges, chromatin state, epigenetics, and cleavage activity are not modeled.
- PAM-incompatible sequence matches may be reported for transparency, but
  sequence similarity and computational categories do not establish biological
  activity or safety.
- Intended-site exclusion may require explicit mapping if the target sequence
  is absent or occurs more than once.
- A partial reference cannot establish genome-wide off-target safety.
- There is no validated on-target efficiency model or experimental validation.

## Integration

Import from either public path:

```python
from engines.crispr import analyze_crispr
# or
from engines.crispr.crispr import analyze_crispr
```

The public function signature is
`analyze_crispr(sequence, reference_sequence=None, config=None)`. The returned
dictionary includes `status`, `module`, `pam_sites_found`,
`guides_generated`, `guides`, `off_target_summary`, and `execution_time_ms`.
Missing reference data is explicitly reported as `off_target_analysis:
"not_performed"` and candidate priority as `Unassessed`.
