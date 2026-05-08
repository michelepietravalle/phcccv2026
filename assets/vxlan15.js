
const L15_FLAG = "PHCCCV{evpn_type2_routes_and_pizza_vni_are_now_sober}";

const vx = {
  device: "DC1-BGW1",
  mode: "exec",
  ctx: null,
  fixed: {
    vlan10: false,
    vniMember: false,
    rtImport: false,
    bgpAdvertise: false
  }
};

function v15Prompt(){
  if(vx.mode==="config") return vx.device+"(config)# ";
  if(vx.mode==="vlan") return vx.device+"(config-vlan)# ";
  if(vx.mode==="nve") return vx.device+"(config-if-nve)# ";
  if(vx.mode==="vni") return vx.device+"(config-if-nve-vni)# ";
  if(vx.mode==="bgp") return vx.device+"(config-router)# ";
  if(vx.mode==="bgp-af") return vx.device+"(config-router-af)# ";
  if(vx.mode==="evpn") return vx.device+"(config-evpn)# ";
  if(vx.mode==="evi") return vx.device+"(config-evpn-evi)# ";
  return vx.device+"# ";
}
function v15Print(s){ const o=document.getElementById("vxlanOut"); o.textContent += s + "\n"; o.scrollTop=o.scrollHeight; }
function v15Solved(){ return vx.fixed.vlan10 && vx.fixed.vniMember && vx.fixed.rtImport && vx.fixed.bgpAdvertise; }

function v15Help(){
return `Device:
devices
connect DC1-BGW1 | connect DC1-LEAF1 | connect DC2-BGW1

Show:
show bgp l2vpn evpn summary
show bgp l2vpn evpn route-type 2
show nve peers
show nve vni
show vlan brief
show l2route evpn mac-ip evi 10
show running-config
ping tenant 89.40.227.20

Config richiesti su DC1-BGW1:
configure terminal
vlan 10
  vn-segment 20010
interface nve1
  member vni 20010
    multisite ingress-replication
evpn
  vni 20010 l2
    route-target import 65065:20010
router bgp 65064
  address-family l2vpn evpn
    advertise-pip
end
check`;
}

function v15Devices(){
return `DC1-BGW1   AS65064   10.10.3.1   multisite border-gateway
DC1-LEAF1  AS65064   10.10.1.1   access leaf
DC2-BGW1   AS65065   10.11.3.1   remote border-gateway`;
}

function showBgpSummary(){
return `BGP summary information for VRF default, address family L2VPN EVPN
Neighbor        V    AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.10.0.1       4 65064    1337    1402       42    0    0 01:12:44  8
10.10.0.2       4 65064    1299    1391       42    0    0 01:12:42  8
10.11.3.1       4 65065    2026    2026       42    0    0 00:59:01  ${vx.fixed.rtImport ? "14" : "3"}`;
}

function showType2(){
if(v15Solved()) return `Route Distinguisher: 10.11.3.1:32777
*> [2]:[0]:[0]:[48]:[0050.7966.680f]:[32]:[89.40.227.20]/272
    10.11.3.1                             100      0 i
    RT:65065:20010 RT:65064:20010 VNI 20010

Route Distinguisher: 10.10.1.1:32777
*> [2]:[0]:[0]:[48]:[0050.7966.680a]:[32]:[89.40.227.10]/272
    10.10.1.1                             100      0 i
    RT:65064:20010 VNI 20010`;
return `Route Distinguisher: 10.11.3.1:32777
*> [2]:[0]:[0]:[48]:[0050.7966.680f]:[32]:[89.40.227.20]/272
    10.11.3.1                             100      0 i
    RT:65065:20010 VNI 20010

% Notice: route present in BGP but not imported into local L2RIB for EVI 10`;
}

function showNvePeers(){
return `Interface Peer-IP          State LearnType Uptime   Router-Mac
nve1      10.10.1.1        Up    CP        01:02:11  5000.0001.0001
nve1      10.11.3.1        Up    CP        00:59:01  5000.0002.0002`;
}
function showNveVni(){
return `Codes: CP - Control Plane, DP - Data Plane

Interface VNI      Multicast-group State Mode Type Flags
nve1      30300    n/a             Up    CP   L3   -
${vx.fixed.vniMember ? "nve1      20010    n/a             Up    CP   L2   MS-IR" : "nve1      20010    n/a             Down  CP   L2   missing member/config"}`;
}
function showVlan(){
return `VLAN Name                             Status    Ports
1    default                          active
10   Clienti-MSW-Pizza                ${vx.fixed.vlan10 ? "active    Eth1/10" : "active    Eth1/10  (NO vn-segment)"}
999  NVE-INFRA                        active`;
}
function showL2route(){
if(v15Solved()) return `Flags -(Rmac):Router MAC (Stt):Static (L):Local (R):Remote

Topology ID  Mac Address    Host IP         Prod  Flags         Seq No  Next-Hops
10           0050.7966.680a  89.40.227.10   BGP   L             0       Local
10           0050.7966.680f  89.40.227.20   BGP   R             0       10.11.3.1`;
return `% No remote MAC-IP routes installed for EVI 10
Hint: controlla VLAN->VNI, member VNI su NVE, route-target import e advertise-pip`;
}
function showRun(){
return `feature nv overlay
feature bgp
nv overlay evpn
!
fabric forwarding anycast-gateway-mac 0000.2222.3333
!
vlan 10
 name Clienti-MSW-Pizza
 ${vx.fixed.vlan10 ? "vn-segment 20010" : "! missing vn-segment 20010"}
!
interface nve1
 no shutdown
 source-interface loopback1
 multisite border-gateway interface loopback100
 member vni 30300 associate-vrf
 ${vx.fixed.vniMember ? "member vni 20010\n  multisite ingress-replication" : "! missing member vni 20010 multisite ingress-replication"}
!
evpn
 vni 20010 l2
  rd auto
  route-target import auto
  route-target export auto
  ${vx.fixed.rtImport ? "route-target import 65065:20010" : "! remote RT 65065:20010 not imported"}
!
router bgp 65064
 address-family l2vpn evpn
  retain route-target all
  ${vx.fixed.bgpAdvertise ? "advertise-pip" : "! missing advertise-pip"}`;
}

function v15Command(raw){
  const cmd = raw.trim(); if(!cmd) return;
  const low = cmd.toLowerCase();
  v15Print(v15Prompt()+cmd);

  if(low==="help" || low==="?") return v15Print(v15Help());
  if(low==="devices") return v15Print(v15Devices());
  if(low==="connect dc1-bgw1"){ vx.device="DC1-BGW1"; vx.mode="exec"; return v15Print("Connected to DC1-BGW1");}
  if(low==="connect dc1-leaf1"){ vx.device="DC1-LEAF1"; vx.mode="exec"; return v15Print("Connected to DC1-LEAF1");}
  if(low==="connect dc2-bgw1"){ vx.device="DC2-BGW1"; vx.mode="exec"; return v15Print("Connected to DC2-BGW1");}

  if(vx.device!=="DC1-BGW1" && low.startsWith("conf")) return v15Print("% Challenge config va fatta su DC1-BGW1");

  if(vx.mode==="exec"){
    if(low==="configure terminal" || low==="conf t"){ vx.mode="config"; return v15Print("Enter configuration commands, one per line. End with CNTL/Z."); }
    if(low==="show bgp l2vpn evpn summary") return v15Print(showBgpSummary());
    if(low==="show bgp l2vpn evpn route-type 2") return v15Print(showType2());
    if(low==="show nve peers") return v15Print(showNvePeers());
    if(low==="show nve vni") return v15Print(showNveVni());
    if(low==="show vlan brief") return v15Print(showVlan());
    if(low==="show l2route evpn mac-ip evi 10") return v15Print(showL2route());
    if(low==="show running-config" || low==="sh run") return v15Print(showRun());
    if(low==="ping tenant 89.40.227.20") return v15Print(v15Solved() ? "PING 89.40.227.20: 56 data bytes\n!!!!!\nSuccess rate is 100 percent" : "PING 89.40.227.20: 56 data bytes\n.....\nSuccess rate is 0 percent\nRemote MAC visible in BGP but not installed/usable.");
    if(low==="check") return v15Print(v15Solved() ? "VXLAN EVPN CHECK: OK\nFlag: "+L15_FLAG+"\nInseriscila nel submitter generale." : "VXLAN EVPN CHECK: FAIL\nEVI 10 / VNI 20010 non è ancora operativo end-to-end.");
  }

  if(vx.mode==="config"){
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="exit"){ vx.mode="exec"; return; }
    if(low==="vlan 10"){ vx.mode="vlan"; return; }
    if(low==="interface nve1"){ vx.mode="nve"; return; }
    if(low==="evpn"){ vx.mode="evpn"; return; }
    if(low==="router bgp 65064"){ vx.mode="bgp"; return; }
  }

  if(vx.mode==="vlan"){
    if(low==="exit"){ vx.mode="config"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="vn-segment 20010"){ vx.fixed.vlan10=true; return v15Print("Mapped VLAN 10 to VNI 20010"); }
  }

  if(vx.mode==="nve"){
    if(low==="exit"){ vx.mode="config"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="member vni 20010"){ vx.mode="vni"; vx.ctx="vni20010"; return; }
  }

  if(vx.mode==="vni"){
    if(low==="exit"){ vx.mode="nve"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="multisite ingress-replication"){ vx.fixed.vniMember=true; return v15Print("Enabled multisite ingress-replication for VNI 20010"); }
    if(low==="ingress-replication protocol bgp"){ return v15Print("% In multisite BGW scenario serve 'multisite ingress-replication'"); }
  }

  if(vx.mode==="evpn"){
    if(low==="exit"){ vx.mode="config"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="vni 20010 l2"){ vx.mode="evi"; return; }
  }

  if(vx.mode==="evi"){
    if(low==="exit"){ vx.mode="evpn"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="route-target import 65065:20010"){ vx.fixed.rtImport=true; return v15Print("Imported remote DC2 RT 65065:20010 for VNI 20010"); }
    if(low==="route-target import auto"){ return v15Print("% auto già presente, ma qui non basta per RT remoto 65065:20010"); }
  }

  if(vx.mode==="bgp"){
    if(low==="exit"){ vx.mode="config"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="address-family l2vpn evpn"){ vx.mode="bgp-af"; return; }
  }

  if(vx.mode==="bgp-af"){
    if(low==="exit"){ vx.mode="bgp"; return; }
    if(low==="end"){ vx.mode="exec"; return; }
    if(low==="advertise-pip"){ vx.fixed.bgpAdvertise=true; return v15Print("Enabled advertise-pip for EVPN"); }
  }

  v15Print("% Invalid command or wrong config context.");
}

function v15SubmitCommand(){ const i=document.getElementById("vxlanCmd"); const c=i.value; i.value=""; v15Command(c); }
function v15Boot(){ const o=document.getElementById("vxlanOut"); if(!o || o.dataset.booted) return; o.dataset.booted="1"; v15Print("PHCCCV VXLAN EVPN Lab — Nexus-ish simulator"); v15Print("Scenario: host DC1 89.40.227.10 non raggiunge host DC2 89.40.227.20 su VLAN 10 / VNI 20010."); v15Print("BGP EVPN vede qualcosa, ma L2RIB/NVE non installa correttamente il remoto."); v15Print("Digita 'help'.\n");}
document.addEventListener("DOMContentLoaded", v15Boot);
