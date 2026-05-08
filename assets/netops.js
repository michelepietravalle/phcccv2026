
const L14_FLAG = "PHCCCV{ospf_is_up_bgp_is_sober_and_the_pizza_routes}";
const netState = { device:"EDGE-1", mode:"exec", edge1:{gi01_shutdown:true, static_route:false, saved:false} };

function l14Prompt(){ return netState.device + (netState.mode==="exec" ? "# " : netState.mode==="config" ? "(config)# " : "(config-if)# "); }
function l14Print(s){ const o=document.getElementById("ciscoOut"); o.textContent += s + "\n"; o.scrollTop=o.scrollHeight; }
function l14Solved(){ return !netState.edge1.gi01_shutdown && netState.edge1.static_route; }

function l14Help(){
return `Comandi:
devices
connect EDGE-1 | connect CORE-1
show ip interface brief
show ip route
show ip ospf neighbor
show running-config
ping 10.66.6.2
traceroute 10.66.6.2
configure terminal
interface gi0/1
no shutdown
ip route 10.66.6.0 255.255.255.0 10.13.37.2
end
write memory
check`;
}

function edgeInt(){
return `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.13.37.1      YES NVRAM  up                    up
GigabitEthernet0/1     10.66.6.1       YES NVRAM  ${netState.edge1.gi01_shutdown ? "administratively down" : "up"} ${netState.edge1.gi01_shutdown ? "down" : "up"}
Loopback0              172.16.255.1    YES NVRAM  up                    up`;
}
function coreInt(){
return `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     10.13.37.2      YES NVRAM  up                    up
GigabitEthernet0/1     10.66.6.2       YES NVRAM  up                    up
Loopback0              172.16.255.2    YES NVRAM  up                    up`;
}
function edgeRoute(){
return `Codes: C - connected, S - static, O - OSPF

C    10.13.37.0/30 is directly connected, GigabitEthernet0/0
${netState.edge1.gi01_shutdown ? "" : "C    10.66.6.0/24 is directly connected, GigabitEthernet0/1\n"}${netState.edge1.static_route ? "S    10.66.6.0/24 [1/0] via 10.13.37.2\n" : ""}O    172.16.255.2/32 [110/2] via 10.13.37.2, GigabitEthernet0/0`;
}
function coreRoute(){
return `Codes: C - connected, S - static, O - OSPF

C    10.13.37.0/30 is directly connected, GigabitEthernet0/0
C    10.66.6.0/24 is directly connected, GigabitEthernet0/1
O    172.16.255.1/32 [110/2] via 10.13.37.1, GigabitEthernet0/0`;
}
function edgeRun(){
return `hostname EDGE-1
!
interface GigabitEthernet0/0
 description CORE-1 transit
 ip address 10.13.37.1 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description PARTY-LAN / pizza vlan
 ip address 10.66.6.1 255.255.255.0
 ${netState.edge1.gi01_shutdown ? "shutdown" : "no shutdown"}
!
router ospf 13
 network 10.13.37.0 0.0.0.3 area 0
!
${netState.edge1.static_route ? "ip route 10.66.6.0 255.255.255.0 10.13.37.2\n" : ""}`;
}
function coreRun(){
return `hostname CORE-1
!
interface GigabitEthernet0/0
 ip address 10.13.37.2 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 ip address 10.66.6.2 255.255.255.0
 no shutdown
!
router ospf 13
 network 10.13.37.0 0.0.0.3 area 0
 network 10.66.6.0 0.0.0.255 area 0`;
}

function l14Command(raw){
  const cmd = raw.trim(); if(!cmd) return;
  const low = cmd.toLowerCase();
  l14Print(l14Prompt()+cmd);

  if(low==="help" || low==="?") return l14Print(l14Help());
  if(low==="devices") return l14Print("EDGE-1  10.13.37.1\nCORE-1  10.13.37.2");
  if(low==="connect edge-1"){ netState.device="EDGE-1"; netState.mode="exec"; return l14Print("Connected to EDGE-1"); }
  if(low==="connect core-1"){ netState.device="CORE-1"; netState.mode="exec"; return l14Print("Connected to CORE-1"); }

  if(netState.mode==="exec"){
    if(low==="configure terminal" || low==="conf t"){ netState.mode="config"; return l14Print("Enter configuration commands, one per line. End with CNTL/Z."); }
    if(low==="show ip interface brief" || low==="sh ip int br") return l14Print(netState.device==="EDGE-1" ? edgeInt() : coreInt());
    if(low==="show ip route" || low==="sh ip route") return l14Print(netState.device==="EDGE-1" ? edgeRoute() : coreRoute());
    if(low==="show running-config" || low==="sh run") return l14Print(netState.device==="EDGE-1" ? edgeRun() : coreRun());
    if(low==="show ip ospf neighbor" || low==="sh ip ospf neigh") return l14Print("Neighbor ID     Pri   State     Address         Interface\n172.16.255.2     1   FULL/DR   10.13.37.2      Gi0/0");
    if(low==="ping 10.66.6.2") return l14Print(l14Solved() ? "!!!!!\nSuccess rate is 100 percent (5/5)" : ".....\nSuccess rate is 0 percent (0/5)");
    if(low==="traceroute 10.66.6.2") return l14Print(l14Solved() ? " 1 10.13.37.2\n 2 10.66.6.2" : " 1 10.13.37.2\n 2 * * *");
    if(low==="write memory" || low==="wr mem") return l14Print("Building configuration...\n[OK]");
    if(low==="check") return l14Print(l14Solved() ? "NETOPS CHECK: OK\nFlag: "+L14_FLAG+"\nInseriscila nel submitter generale." : "NETOPS CHECK: FAIL\nPARTY-LAN non ancora raggiungibile.");
  }

  if(netState.mode==="config"){
    if(low==="end" || low==="exit"){ netState.mode="exec"; return; }
    if(low==="interface gi0/1" || low==="int gi0/1" || low==="interface gigabitethernet0/1"){
      if(netState.device!=="EDGE-1") return l14Print("% Questo fix serve su EDGE-1.");
      netState.mode="if"; return;
    }
    if(low==="ip route 10.66.6.0 255.255.255.0 10.13.37.2"){
      if(netState.device!=="EDGE-1") return l14Print("% Wrong box. Static route su EDGE-1.");
      netState.edge1.static_route=true; return;
    }
    if(low.startsWith("router ") || low.startsWith("network ")) return l14Print("% OSPF è già a posto. Non tutto è colpa di OSPF.");
  }

  if(netState.mode==="if"){
    if(low==="end"){ netState.mode="exec"; return; }
    if(low==="exit"){ netState.mode="config"; return; }
    if(low==="no shutdown" || low==="no shut"){ netState.edge1.gi01_shutdown=false; return l14Print("GigabitEthernet0/1 changed state to up\nLine protocol changed state to up"); }
    if(low==="shutdown"){ netState.edge1.gi01_shutdown=true; return l14Print("GigabitEthernet0/1 administratively down. Hai spento la pizza."); }
  }

  l14Print("% Invalid input detected at '^' marker. O forse sei su Huawei.");
}

function l14SubmitCommand(){ const i=document.getElementById("ciscoCmd"); const c=i.value; i.value=""; l14Command(c); }
function l14Boot(){ const o=document.getElementById("ciscoOut"); if(!o || o.dataset.booted) return; o.dataset.booted="1"; l14Print("PHCCCV NetOps Shell — Cisco-ish simulator"); l14Print("Scenario: da EDGE-1 non si raggiunge 10.66.6.2 sulla PARTY-LAN."); l14Print("Obiettivo: ripristina reachability e poi esegui 'check'."); l14Print("Digita 'help'.\n"); }
document.addEventListener("DOMContentLoaded", l14Boot);
