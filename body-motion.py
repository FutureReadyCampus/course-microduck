"""Regenerate the chapter 1 teaching model using mujoco 4.2.0. No hardware parameters."""
import json
from pathlib import Path
import mujoco as mj
import numpy as np

# One drawing unit = 1 mm. Free rigid object constrained to a vertical plane.
base = Path(__file__).parent / "docs"
model = mj.MjModel.from_xml_path(str(base / "practice/balance.xml"))
data = mj.MjData(model)
runs = {}
for angle in (10,20,30,40):
    mj.mj_resetData(model,data)
    a = np.deg2rad(angle)
    data.qpos[:] = [.080*(1-np.cos(a)), .080*np.sin(a), a]
    mj.mj_forward(model,data)
    trace = []
    for _ in range(81):
        x,z,rotation=data.qpos
        trace.append([round(x*1000,2),round(z*1000,2),round(float(np.rad2deg(rotation)),2)])
        mj.mj_step(model,data,nstep=10)
    print(angle,trace[-1],min(s[2] for s in trace),max(s[2] for s in trace),model.body_ipos[1])
    runs[angle]=trace
(base/"balance-data.js").write_text("// MuJoCo poses at 50 Hz: horizontal mm, height mm, roll degrees.\nexport const poses = "+json.dumps(runs)+";\n")
