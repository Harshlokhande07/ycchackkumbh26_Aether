"""Population genetics summary metrics, Wilson CI, and percentile helpers."""

import math
from typing import Any


def percentile(sorted_values: list[float], q: float) -> float:
    """Compute linear-interpolated percentile q in [0, 100] from a sorted list."""
    if not sorted_values:
        return 0.0
    if len(sorted_values) == 1:
        return float(sorted_values[0])
    pos = (q / 100.0) * (len(sorted_values) - 1)
    lo = math.floor(pos)
    hi = math.ceil(pos)
    if lo == hi:
        return float(sorted_values[lo])
    frac = pos - lo
    return float(sorted_values[lo] * (1.0 - frac) + sorted_values[hi] * frac)


def wilson_interval(successes: int, total: int, z: float = 1.96) -> tuple[float, float, float]:
    """Return (proportion, ci_low, ci_high) using 95% Wilson score interval."""
    if total <= 0:
        return 0.0, 0.0, 0.0
    p = successes / total
    z2 = z * z
    denom = 1.0 + z2 / total
    center = (p + z2 / (2.0 * total)) / denom
    half_width = (z * math.sqrt((p * (1.0 - p) + z2 / (4.0 * total)) / total)) / denom
    return round(p, 4), round(max(0.0, center - half_width), 4), round(min(1.0, center + half_width), 4)


def compute_generation_stats(
    hap1: list[int],
    hap2: list[int],
    inbreeding_f: list[float],
    loci: int,
) -> dict[str, Any]:
    """Compute N, Ho, He, mean pedigree F, F_IS, allelic diversity, and segregating loci."""
    n = len(hap1)
    if n == 0:
        return {
            "n": 0,
            "ho": 0.0,
            "he": 0.0,
            "f": 0.0,
            "f_is": 0.0,
            "allelic_diversity": 0.0,
            "segregating_loci": 0,
        }

    # Ho via bit_count on XOR of haplotypes
    het_sum = 0
    for h1, h2 in zip(hap1, hap2, strict=True):
        het_sum += (h1 ^ h2).bit_count()
    ho = het_sum / (n * loci)

    # He, allelic diversity, and segregating loci across loci using fast set-bit scan
    two_n = 2 * n
    counts = [0] * loci
    for h in hap1:
        while h:
            lsb = h & -h
            counts[lsb.bit_length() - 1] += 1
            h ^= lsb
    for h in hap2:
        while h:
            lsb = h & -h
            counts[lsb.bit_length() - 1] += 1
            h ^= lsb

    he_sum = 0.0
    allelic_sum = 0
    segregating = 0
    for alt_count in counts:
        p = alt_count / two_n
        if 0 < alt_count < two_n:
            segregating += 1
            allelic_sum += 2
        else:
            allelic_sum += 1
        he_sum += 2.0 * p * (1.0 - p)

    he = he_sum / loci
    mean_f = sum(inbreeding_f) / n
    f_is = (1.0 - (ho / he)) if he > 1e-12 else 0.0
    allelic_div = allelic_sum / loci

    return {
        "n": n,
        "ho": ho,
        "he": he,
        "f": mean_f,
        "f_is": f_is,
        "allelic_diversity": allelic_div,
        "segregating_loci": segregating,
    }
