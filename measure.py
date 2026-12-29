"""Rebuild the manual's measured positions with mujoco==4.2.0."""
import json
from pathlib import Path
import mujoco as mj

folder = Path(__file__).parent / "docs"
runs = []
for friction in (0.08, 1.0):
    model = mj.MjModel.from_xml_path(str(folder / "practice/slope.xml"))
    model.geom_friction[-1, 0] = friction
    data = mj.MjData(model)
    x0 = data.qpos[[0,7]]
    samples = []
    for i in range(12):
        samples.append([round(float(x), 5) for x in data.qpos[[0,7]] - x0])
        mj.mj_step(model, data, nstep=50)
    runs.append(samples)
print(runs)
(folder / "positions.js").write_text("export const runs = " + json.dumps(runs) + ";\n")
