"""Pure-Python Gotoh global alignment with affine gap penalties and banded fallback."""

from dataclasses import dataclass

NEG_INF = -10**12
FULL_DP_CELL_LIMIT = 4_500_000


@dataclass(frozen=True)
class AlignmentResult:
    aligned_a: str
    aligned_b: str
    midline: str
    alignment_score: int
    method: str
    band_width: int | None


def score_alignment(
    aligned_a: str,
    aligned_b: str,
    match: int,
    mismatch: int,
    gap_open: int,
    gap_extend: int,
) -> int:
    """Recompute exact affine-gap score directly from two aligned strings."""
    total = 0
    in_gap_a = False
    in_gap_b = False

    for ca, cb in zip(aligned_a, aligned_b, strict=True):
        if ca == "-" and cb == "-":
            continue
        if ca == "-":
            total += gap_extend if in_gap_a else (gap_open + gap_extend)
            in_gap_a = True
            in_gap_b = False
        elif cb == "-":
            total += gap_extend if in_gap_b else (gap_open + gap_extend)
            in_gap_b = True
            in_gap_a = False
        else:
            in_gap_a = False
            in_gap_b = False
            total += match if ca == cb else mismatch
    return total


def _build_midline(aligned_a: str, aligned_b: str) -> str:
    chars: list[str] = []
    for ca, cb in zip(aligned_a, aligned_b, strict=True):
        if ca == "-" or cb == "-":
            chars.append(" ")
        elif ca == cb:
            chars.append("|")
        else:
            chars.append(".")
    return "".join(chars)


def _gotoh_full(
    seq_a: str,
    seq_b: str,
    match: int,
    mismatch: int,
    gap_open: int,
    gap_extend: int,
) -> AlignmentResult:
    n = len(seq_a)
    m = len(seq_b)
    cols = m + 1

    # State codes: 0 = M, 1 = I (gap in B / consume A), 2 = D (gap in A / consume B)
    # Compact flat bytearrays for traceback to keep memory low on 2kb x 2kb.
    tb_m = bytearray((n + 1) * cols)
    tb_i = bytearray((n + 1) * cols)
    tb_d = bytearray((n + 1) * cols)

    prev_m = [NEG_INF] * cols
    prev_i = [NEG_INF] * cols
    prev_d = [NEG_INF] * cols

    prev_m[0] = 0
    for j in range(1, cols):
        prev_d[j] = gap_open + j * gap_extend
        tb_d[j] = 0 if j == 1 else 2

    for i in range(1, n + 1):
        curr_m = [NEG_INF] * cols
        curr_i = [NEG_INF] * cols
        curr_d = [NEG_INF] * cols

        curr_i[0] = gap_open + i * gap_extend
        row_offset = i * cols
        tb_i[row_offset] = 0 if i == 1 else 1

        ai = seq_a[i - 1]
        for j in range(1, cols):
            # I[i][j]: gap in B (consume A[i-1])
            from_m_i = prev_m[j] + gap_open + gap_extend
            from_i_i = prev_i[j] + gap_extend
            if from_m_i >= from_i_i:
                curr_i[j] = from_m_i
                tb_i[row_offset + j] = 0
            else:
                curr_i[j] = from_i_i
                tb_i[row_offset + j] = 1

            # D[i][j]: gap in A (consume B[j-1])
            from_m_d = curr_m[j - 1] + gap_open + gap_extend
            from_d_d = curr_d[j - 1] + gap_extend
            if from_m_d >= from_d_d:
                curr_d[j] = from_m_d
                tb_d[row_offset + j] = 0
            else:
                curr_d[j] = from_d_d
                tb_d[row_offset + j] = 2

            # M[i][j]: match/mismatch; deterministic tie-break: M >= I >= D
            sub = match if ai == seq_b[j - 1] else mismatch
            pm = prev_m[j - 1]
            pi = prev_i[j - 1]
            pd = prev_d[j - 1]
            if pm >= pi and pm >= pd:
                curr_m[j] = pm + sub
                tb_m[row_offset + j] = 0
            elif pi >= pd:
                curr_m[j] = pi + sub
                tb_m[row_offset + j] = 1
            else:
                curr_m[j] = pd + sub
                tb_m[row_offset + j] = 2

        prev_m, prev_i, prev_d = curr_m, curr_i, curr_d

    # Deterministic end state tie-break: M >= I >= D
    end_m, end_i, end_d = prev_m[m], prev_i[m], prev_d[m]
    if end_m >= end_i and end_m >= end_d:
        state = 0
        best_score = end_m
    elif end_i >= end_d:
        state = 1
        best_score = end_i
    else:
        state = 2
        best_score = end_d

    aligned_a: list[str] = []
    aligned_b: list[str] = []
    i, j = n, m
    while i > 0 or j > 0:
        idx = i * cols + j
        if state == 0:
            state = tb_m[idx]
            aligned_a.append(seq_a[i - 1])
            aligned_b.append(seq_b[j - 1])
            i -= 1
            j -= 1
        elif state == 1:
            state = tb_i[idx]
            aligned_a.append(seq_a[i - 1])
            aligned_b.append("-")
            i -= 1
        else:
            state = tb_d[idx]
            aligned_a.append("-")
            aligned_b.append(seq_b[j - 1])
            j -= 1

    al_a = "".join(reversed(aligned_a))
    al_b = "".join(reversed(aligned_b))
    return AlignmentResult(
        aligned_a=al_a,
        aligned_b=al_b,
        midline=_build_midline(al_a, al_b),
        alignment_score=best_score,
        method="full",
        band_width=None,
    )


def _gotoh_banded(
    seq_a: str,
    seq_b: str,
    match: int,
    mismatch: int,
    gap_open: int,
    gap_extend: int,
    half_band: int,
) -> AlignmentResult:
    n = len(seq_a)
    m = len(seq_b)
    # Sparse dict traceback only for cells inside the band
    tb_m: dict[tuple[int, int], int] = {}
    tb_i: dict[tuple[int, int], int] = {}
    tb_d: dict[tuple[int, int], int] = {}

    prev_m: dict[int, int] = {0: 0}
    prev_i: dict[int, int] = {}
    prev_d: dict[int, int] = {}
    for j in range(1, min(m, half_band) + 1):
        prev_d[j] = gap_open + j * gap_extend
        tb_d[(0, j)] = 0 if j == 1 else 2

    for i in range(1, n + 1):
        curr_m: dict[int, int] = {}
        curr_i: dict[int, int] = {}
        curr_d: dict[int, int] = {}

        center = (i * m) // max(1, n)
        j_start = max(0, center - half_band)
        j_end = min(m, center + half_band)

        if j_start == 0:
            curr_i[0] = gap_open + i * gap_extend
            tb_i[(i, 0)] = 0 if i == 1 else 1

        ai = seq_a[i - 1]
        for j in range(max(1, j_start), j_end + 1):
            from_m_i = prev_m.get(j, NEG_INF) + gap_open + gap_extend
            from_i_i = prev_i.get(j, NEG_INF) + gap_extend
            if from_m_i >= from_i_i:
                curr_i[j] = from_m_i
                tb_i[(i, j)] = 0
            else:
                curr_i[j] = from_i_i
                tb_i[(i, j)] = 1

            from_m_d = curr_m.get(j - 1, NEG_INF) + gap_open + gap_extend
            from_d_d = curr_d.get(j - 1, NEG_INF) + gap_extend
            if from_m_d >= from_d_d:
                curr_d[j] = from_m_d
                tb_d[(i, j)] = 0
            else:
                curr_d[j] = from_d_d
                tb_d[(i, j)] = 2

            sub = match if ai == seq_b[j - 1] else mismatch
            pm = prev_m.get(j - 1, NEG_INF)
            pi = prev_i.get(j - 1, NEG_INF)
            pd = prev_d.get(j - 1, NEG_INF)
            if pm >= pi and pm >= pd:
                curr_m[j] = pm + sub
                tb_m[(i, j)] = 0
            elif pi >= pd:
                curr_m[j] = pi + sub
                tb_m[(i, j)] = 1
            else:
                curr_m[j] = pd + sub
                tb_m[(i, j)] = 2

        prev_m, prev_i, prev_d = curr_m, curr_i, curr_d

    end_m = prev_m.get(m, NEG_INF)
    end_i = prev_i.get(m, NEG_INF)
    end_d = prev_d.get(m, NEG_INF)
    if end_m >= end_i and end_m >= end_d:
        state = 0
        best_score = end_m
    elif end_i >= end_d:
        state = 1
        best_score = end_i
    else:
        state = 2
        best_score = end_d

    aligned_a: list[str] = []
    aligned_b: list[str] = []
    i, j = n, m
    while i > 0 or j > 0:
        if state == 0:
            state = tb_m[(i, j)]
            aligned_a.append(seq_a[i - 1])
            aligned_b.append(seq_b[j - 1])
            i -= 1
            j -= 1
        elif state == 1:
            state = tb_i[(i, j)]
            aligned_a.append(seq_a[i - 1])
            aligned_b.append("-")
            i -= 1
        else:
            state = tb_d[(i, j)]
            aligned_a.append("-")
            aligned_b.append(seq_b[j - 1])
            j -= 1

    al_a = "".join(reversed(aligned_a))
    al_b = "".join(reversed(aligned_b))
    return AlignmentResult(
        aligned_a=al_a,
        aligned_b=al_b,
        midline=_build_midline(al_a, al_b),
        alignment_score=best_score,
        method="banded",
        band_width=half_band * 2,
    )


def align_global(
    seq_a: str,
    seq_b: str,
    match: int = 2,
    mismatch: int = -1,
    gap_open: int = -5,
    gap_extend: int = -1,
) -> AlignmentResult:
    """Align two DNA sequences globally using affine gap penalties (Gotoh)."""
    if len(seq_a) * len(seq_b) <= FULL_DP_CELL_LIMIT:
        return _gotoh_full(seq_a, seq_b, match, mismatch, gap_open, gap_extend)

    half_band = max(abs(len(seq_a) - len(seq_b)), 64) + 64
    return _gotoh_banded(seq_a, seq_b, match, mismatch, gap_open, gap_extend, half_band)
