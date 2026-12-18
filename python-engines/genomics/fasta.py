"""FASTA parsing, normalization, and validation for comparative genomics."""

from dataclasses import dataclass

MAX_SEQUENCE_LENGTH = 50_000
VALID_BASES = set("ATCGN")


class FastaValidationError(ValueError):
    """Raised when a FASTA or raw nucleotide sequence fails validation."""

    def __init__(self, field: str, message: str) -> None:
        super().__init__(message)
        self.field = field
        self.message = message


@dataclass(frozen=True)
class ParsedSequence:
    name: str
    sequence: str
    length: int
    gc_percent: float
    n_count: int
    warnings: list[str]


def parse_fasta_single(
    raw_text: str,
    field: str,
    default_name: str,
    max_length: int = MAX_SEQUENCE_LENGTH,
) -> ParsedSequence:
    """Parse raw DNA or FASTA text; use first record on multi-record input."""
    if not isinstance(raw_text, str) or not raw_text.strip():
        raise FastaValidationError(field, f"{field} must not be empty.")

    lines = raw_text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    warnings: list[str] = []

    records: list[tuple[str, list[str]]] = []
    current_name: str | None = None
    current_chunks: list[str] = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith(">"):
            if current_name is not None:
                records.append((current_name, current_chunks))
            header = stripped[1:].strip()
            current_name = header.split(maxsplit=1)[0] if header else default_name
            current_chunks = []
        else:
            if current_name is None:
                current_name = default_name
            current_chunks.append(stripped)

    if current_name is not None:
        records.append((current_name, current_chunks))

    if not records:
        raise FastaValidationError(field, f"{field} contains no sequence data.")

    if len(records) > 1:
        warnings.append(
            f"{field}: multi-record FASTA detected ({len(records)} records); using first record '{records[0][0]}'."
        )

    rec_name, rec_chunks = records[0]
    joined = "".join("".join(rec_chunks).split()).upper()
    if not joined:
        raise FastaValidationError(field, f"{field} header '{rec_name}' has no sequence bases.")

    if len(joined) > max_length:
        raise FastaValidationError(
            field,
            f"{field} length ({len(joined)} bp) exceeds maximum allowed {max_length} bp.",
        )

    if "U" in joined:
        u_count = joined.count("U")
        joined = joined.replace("U", "T")
        warnings.append(f"{field}: converted {u_count} RNA 'U' base(s) to 'T'.")

    bad_positions: list[str] = []
    for idx, base in enumerate(joined, start=1):
        if base not in VALID_BASES:
            bad_positions.append(f"'{base}'@{idx}")
            if len(bad_positions) >= 5:
                break

    if bad_positions:
        raise FastaValidationError(
            field,
            f"{field} contains invalid characters (allowed: A,T,C,G,N): {', '.join(bad_positions)}.",
        )

    length = len(joined)
    gc_count = joined.count("G") + joined.count("C")
    n_count = joined.count("N")
    gc_percent = round(100.0 * gc_count / length, 2)

    return ParsedSequence(
        name=rec_name,
        sequence=joined,
        length=length,
        gc_percent=gc_percent,
        n_count=n_count,
        warnings=warnings,
    )
