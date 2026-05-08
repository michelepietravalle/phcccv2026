LEVEL 15 — VXLAN EVPN Multisite Hangover

Flag:
PHCCCV{evpn_type2_routes_and_pizza_vni_are_now_sober}

Scenario:
DC1-BGW1 vede Type-2 da DC2 in BGP, ma EVI 10 / VNI 20010 non installa correttamente remoto in L2RIB/NVE.
Servono più fix in contesti diversi.

Soluzione prevista:

show bgp l2vpn evpn summary
show bgp l2vpn evpn route-type 2
show nve peers
show nve vni
show vlan brief
show l2route evpn mac-ip evi 10
show running-config

configure terminal
vlan 10
 vn-segment 20010
exit
interface nve1
 member vni 20010
  multisite ingress-replication
end

configure terminal
evpn
 vni 20010 l2
  route-target import 65065:20010
end

configure terminal
router bgp 65064
 address-family l2vpn evpn
  advertise-pip
end

ping tenant 89.40.227.20
check

Nota:
È un simulatore JS, non tocca apparati reali.
