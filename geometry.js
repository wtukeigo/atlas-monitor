// Each volume is [inner radius, outer radius, z start, z end, endcap], metres.
const barrel=(a,b,z)=>[a,b,-z,z,false]
const disks=(a,b,z,t)=>[[a,b,z,z+t,true],[a,b,-z-t,-z,true]]
const rings=(rs,t,z)=>rs.map(r=>barrel(r-t/2,r+t/2,z))
const layers=[
 ['Pipe','Beam Pipe','#9eafc8',[barrel(.0235,.025,22)]],
 ['IBL','Insertable B-Layer','#ff7696',rings([.0335],.002,.33)],
 ['Pixel','Pixel Detector','#ffad68',[...rings([.0505,.0885,.1225],.003,.4),...[.495,.58,.65].flatMap(z=>disks(.089,.15,z,.008))]],
 ['SCT','Semiconductor Tracker','#71ebae',[...rings([.299,.371,.443,.514],.008,.75),...[.85,.93,1.09,1.3,1.4,1.77,2.12,2.5,2.72].flatMap(z=>disks(.28,.56,z,.016))]],
 ['TRT','Transition Radiation Tracker','#41c1a6',[barrel(.56,1.07,.71),...disks(.62,1.07,.83,1.89)]],
 ['Solenoid','Central Solenoid','#b5bff1',[barrel(1.23,1.28,2.9)]],
 ['EM','Electromagnetic Calorimeter','#39c8ee',[[1.43,1.5],[1.5,1.58],[1.58,1.9],[1.9,2]].map(([a,b])=>barrel(a,b,3.2)).concat(disks(.33,2.03,3.63,.62))],
 ['Tile','Tile Calorimeter','#ef994b',[barrel(2.28,4.25,2.82),[2.28,4.25,3.55,6.1,false],[2.28,4.25,-6.1,-3.55,false]]],
 ['HEC','Hadronic Endcap Calorimeter','#ee715b',disks(.48,2.03,4.3,1.75)],
 ['FCal','Forward Calorimeter','#f8da75',disks(.08,.45,4.7,1.35)],
 ['Toroid','Air-core Toroid Magnets','#e7b768',[barrel(4.7,10.05,12.5),...disks(.82,5.35,8.1,5)]],
 ['MDT','Monitored Drift Tubes','#6b99e4',[...rings([5,7.5,10],.24,12),...[7.4,14,21.5].flatMap((z,i)=>disks(i+1,i?10.5:5,z,.32))]],
 ['RPC','Resistive Plate Chambers','#b085ee',rings([7.2,7.8,10.35],.09,12)],
 ['TGC','Thin Gap Chambers','#5f83c2',[13.5,14.6,15].flatMap(z=>disks(1.65,10,z,.1))],
 ['CSC','Cathode Strip Chambers','#f38fc4',disks(.85,2.1,7,.2)]
].map(([id,name,color,vol],i)=>({id,name,color,vol,on:true,alpha:i<7?58:i<10?42:i===10?82:18}))
