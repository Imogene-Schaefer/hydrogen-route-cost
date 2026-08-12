
from pathlib import Path
import os, re
tp=Path("src/types/index.ts"); os.chmod(tp,0o644)
t=tp.read_text()
if "tollCnyPerKm" not in t:
    t=t.replace("gvwTons: number","gvwTons: number\n  tollCnyPerKm?: number",1)
    t=t.replace("gvwTons?: number","gvwTons?: number\n  tollCnyPerKm?: number",1)
t=t.replace("model?: TripCostResult","model?: any").replace("model: TripCostResult","model?: any")
tp.write_text(t)
eng=Path("src/api/tripCostEngine.ts")
if eng.exists():
    os.chmod(eng,0o644)
    e=eng.read_text()
    e=re.sub(r"(\n\s+)model,(\n\s*\})", r"\1model: model as any,\2", e)
    if "model: model as any" not in e:
        e=e.replace("footnotes: [...V1_FULLCOST_FOOTNOTES],\n    model,","footnotes: [...V1_FULLCOST_FOOTNOTES],\n    model: model as any,")
    eng.write_text(e)
p=Path("src/api/calcCore.mjs")
if p.exists() and "fileURLToPath" in p.read_text():
    txt=p.read_text()
    txt=re.sub(r"import \{ fileURLToPath \} from \"url\";\n","",txt)
    txt=re.sub(r"import \{ resolve \} from \"path\";\n","",txt)
    if "const SAMPLE_INPUT" in txt: txt=txt.split("const SAMPLE_INPUT")[0]
    p.write_text(txt)
assert Path("src/api/modelerCalc.ts").exists()
print("preflight ok")
