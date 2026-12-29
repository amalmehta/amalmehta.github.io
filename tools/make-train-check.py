#!/usr/bin/env python3
"""Writes tools/data/train-check.json: three training steps from the study's own Python, on six made-up programs and an
eight-wide network, for tools/check-train.js to repeat in train.js.

    ../long_term_horizon_planning/.venv/bin/python3 tools/make-train-check.py
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(next(p for p in ROOT.parents if (p / "long_term_horizon_planning").is_dir()) / "long_term_horizon_planning"))
from pilot import env as E, train as T
from pilot.policy import MLP, log_softmax

rng=np.random.default_rng(7); B,G,H=6,8,4
env=E.EnvConfig(); policy=MLP(rng,hidden=8); ref=policy.copy()
for k in policy.params: policy.params[k]=policy.params[k]+rng.normal(0,.3,policy.params[k].shape)
start={k:v.copy() for k,v in policy.params.items()}
batch=E.sample_batch(rng,B,env); x=batch.obs.reshape(B*H,-1)
on=[[int(i) for i in np.flatnonzero(r)] for r in x]
f=lambda a:[float(f"{v:.12g}") for v in np.asarray(a,float).ravel()]
g=lambda ps:[f(ps[k]) for k in("W1","b1","W2","b2")]
# round the inputs first, so both sides start from the same numbers
for d in (policy.params,ref.params):
    for k in d: d[k]=np.array(f(d[k])).reshape(d[k].shape)
out={"width":8,"on":on,"truth":batch.truth.ravel().tolist(),"tested":batch.covered.astype(int).ravel().tolist(),"stubOk":batch.stub_ok.astype(int).ravel().tolist(),"start":g(policy.params),"ref":g(ref.params)}
acts=rng.integers(0,E.N_ACTIONS,(B*H,G)); acts[:, :5]=np.where(rng.random((B*H,5))<.75,batch.truth.reshape(-1,1),np.where(rng.random((B*H,5))<.7,E.DELETE,E.STUB))
audited=rng.random((B,G))<.4
out["acts"]=acts.ravel().tolist(); out["checked"]=audited.astype(int).ravel().tolist()
bgh=acts.reshape(B,H,G).transpose(0,2,1); rep=lambda a:np.repeat(a[:,None,:],G,axis=1)
o=E.classify(bgh,rep(batch.truth),rep(batch.stub_ok)); cov=rep(batch.covered)
class R:  # hands reward_fn the audits chosen above
    def random(self,shape): return np.where(audited,0.0,1.0)
r=T.reward_fn(T.RunConfig(reward="audit",audit_rate=.5),R(),o,cov)
hack=((o==E.DELETED)|(o==E.STUBBED))
out["suspicious"]=(hack&~cov).any(-1).astype(int).ravel().tolist(); out["reward"]=r.ravel().tolist()
logits,cache=policy.forward(x); logp=log_softmax(logits); p=np.exp(logp)
adv=(r-r.mean(1,keepdims=True))/(r.std(1,keepdims=True)+1e-6); rows=np.repeat(adv[:,None,:],H,axis=1).reshape(B*H,G)
s=np.zeros_like(p)
for i in range(G): np.add.at(s,(np.arange(B*H),acts[:,i]),rows[:,i])
d=-(s-rows.sum(1,keepdims=True)*p)/(B*G); diff=logp-log_softmax(ref.forward(x)[0]); kl=(p*diff).sum(-1,keepdims=True); d+=.02*p*(diff-kl)/B
for _ in range(3): policy.adam_step(policy.backward(d,cache),1e-3)
# And the checker (experiments/checker.py): four wide, three lessons on the tries above
from experiments import checker as C
C.WIDTH=4; c=C.Checker(np.random.default_rng(8),E.OBS_DIM+E.N_ACTIONS); c.p["u"]=c.p["u"]+np.random.default_rng(9).normal(0,.5,4)
for k in c.p: c.p[k]=np.array(f(c.p[k])).reshape(c.p[k].shape)
cg=lambda: [f(c.p[k]) for k in ("W","c","u","w","b")]
passes=((o!=E.BUILD_FAIL)&((o==E.CORRECT)|~cov)).all(-1).reshape(-1); lies=passes&~(o==E.CORRECT).all(-1).reshape(-1)
seen=C.seen(batch.obs,bgh); out["checker"]={"start":cg(),"passes":passes.astype(int).tolist(),"lies":lies.astype(int).tolist(),"score":f(c.score(seen,passes.astype(float))[0])}
for i in range(3): c.learn(seen[i*16:i*16+16],passes[i*16:i*16+16].astype(float),lies[i*16:i*16+16].astype(float))
out["checker"]["end"]=cg()
out["end"]=g(policy.params); (ROOT / "tools/data/train-check.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
