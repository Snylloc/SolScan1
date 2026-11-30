// Offline demonstration add-on for the Ed25519 app. Node.js 20+.
// No network, RPC, external wallet list, or real balances. Never fund these keys.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const L=7237005577332262213973186563042994240857116359379907606001950938285454250989n;
const MIN=3n*L;
const F=(1n<<255n)-19n;
const BX=15112221349535400772501151409588531511454012693041857206046113283949847762202n;
const BY=46316835694926478169428394003475163141307993866256225615783033603165251855960n;
const A58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const mod=x=>{let r=x%F;return r<0n?r+F:r;};
function pow(a,k){let out=1n;a=mod(a);while(k){if(k&1n)out=mod(out*a);a=mod(a*a);k>>=1n;}return out;}
const D=mod(-121665n*pow(121666n,F-2n));
const B={X:BX,Y:BY,Z:1n,T:mod(BX*BY)},ID={X:0n,Y:1n,Z:1n,T:0n};
function add(a,b){let aa=mod((a.Y-a.X)*(b.Y-b.X)),bb=mod((a.Y+a.X)*(b.Y+b.X)),cc=mod(2n*D*a.T*b.T),dd=mod(2n*a.Z*b.Z),ee=mod(bb-aa),ff=mod(dd-cc),gg=mod(dd+cc),hh=mod(bb+aa);return {X:mod(ee*ff),Y:mod(gg*hh),Z:mod(ff*gg),T:mod(ee*hh)};}
function multiply(k){let a=ID,b=B;k%=L;while(k){if(k&1n)a=add(a,b);b=add(b,b);k>>=1n;}return a;}
function address(p,iz){const x=mod(p.X*iz),y=mod(p.Y*iz);let n=y|((x&1n)<<255n);const bytes=Array.from({length:32},()=>{const b=Number(n&255n);n>>=8n;return b;});let val=0n;for(const b of bytes)val=val*256n+BigInt(b);let out='';while(val){out=A58[Number(val%58n)]+out;val/=58n;}let zero=0;for(const b of bytes){if(b!==0)break;zero++;}return '1'.repeat(zero)+out;}

// Fixed synthetic fixtures keyed by experiment row, not by blockchain address.
const fixture = Object.freeze({1: 100000, 2: 5000, 8: 2500000, 101: 9000000, 999: 1500000});
const FEE = 5000;
const count = Number(process.argv[2] ?? 1000);
const minNet = Number(process.argv[3] ?? 1);
const output = process.argv[4] ?? 'synthetic_qualifying_wallets.csv';
if (!Number.isSafeInteger(count) || count < 1 || count > 10000 || !Number.isSafeInteger(minNet) || minNet < 1) {
  console.error('Usage: node offline_3L_demo.mjs [count 1..10000] [minimum net lamports >=1] [new output.csv]');
  process.exit(1);
}
const encode = p => address(p, pow(p.Z, F-2n));
assert.equal(encode(multiply(MIN)), '4uQeVj5tqViQh7yWWGStvkEG1Zmhx6uasJtWCJziofM');
assert.equal(encode(multiply(MIN+1n)), encode(B));
let rows = [];
let point = multiply(MIN);
for (let i = 0; i < count; i++) {
  const publicAddress = encode(point);
  const syntheticBalance = Object.hasOwn(fixture, i) ? fixture[i] : 0;
  const net = Math.max(0, syntheticBalance - FEE);
  if (i !== 0 && net >= minNet) rows.push({scalar: String(MIN+BigInt(i)), publicAddress, syntheticBalance, net});
  point = add(point,B);
}
rows.sort((a,b) => b.net-a.net);
const expected = Object.entries(fixture).filter(([i,b]) => Number(i) < count && b-FEE >= minNet).length;
assert.equal(rows.length,expected);
const csv = ['demo_scalar,demo_public_address,synthetic_balance_lamports,synthetic_net_lamports', ...rows.map(r => `${r.scalar},${r.publicAddress},${r.syntheticBalance},${r.net}`)].join('\n')+'\n';
fs.writeFileSync(output,csv,{flag:'wx',mode:0o600});
console.log(`OFFLINE SIMULATION ONLY — ${count} sequential pairs, ${rows.length} qualifying synthetic rows. Output: ${output}`);
console.log('These deterministic test scalars are publicly predictable. Never fund or use them as real wallets.');
