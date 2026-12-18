"""Register `engines.crispr` alias so Yash's unmodified tests import cleanly."""

import sys
import types
from pathlib import Path

CRISPR_DIR = Path(__file__).resolve().parent.parent
if str(CRISPR_DIR) not in sys.path:
    sys.path.insert(0, str(CRISPR_DIR))

import crispr  # noqa: E402

engines_pkg = types.ModuleType("engines")
engines_pkg.__path__ = [str(CRISPR_DIR.parent)]
engines_crispr_pkg = types.ModuleType("engines.crispr")
engines_crispr_pkg.analyze_crispr = crispr.analyze_crispr
engines_crispr_pkg.crispr = crispr

sys.modules.setdefault("engines", engines_pkg)
sys.modules.setdefault("engines.crispr", engines_crispr_pkg)
sys.modules.setdefault("engines.crispr.crispr", crispr)
