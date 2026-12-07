const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {offset} = require('../map/pin-layout.js');
const source = fs.readFileSync(new URL('../map/app.js', 'file://' + __filename), 'utf8');
const render = source.slice(source.indexOf('function renderMapMarkers() {'), source.indexOf('\nfunction fitResults()', source.indexOf('function renderMapMarkers() {')));
const tcl = require('../map/data/organisations.json').find(org => org.id === 'seed-1');
assert.equal(tcl.city, 'Barcelona');
assert.equal(tcl.country, 'Spain');
class Marker {
  constructor({element,offset}){this.element=element;this.offset=offset||[0,0];}
  setLngLat(coordinates){this.coordinates=coordinates;return this;}
  addTo(){return this;}
  setOffset(value){this.offset=value;}
  getElement(){return this.element;}
  remove(){}
}
function fixture(selected, longitude=2.1699, width=390, height=580) {
  const point={x:width/2,y:height/2};
  const context={all:[tcl],located:()=>true,selectedMapOrganisation:selected?tcl:null,
    clusterSourceId:'organisations',clusterRevision:1,markers:new Map(),markerOffsets:new WeakMap(),
    pointGroups:new Map(),document:{activeElement:null},maplibregl:{Marker},
    window:{MCHPinLayout:{offset}},organisationPin:()=>element(),el:()=>element(),
    $:()=>({focus(){}}),zoomToCluster(){},
    map:{getSource:()=>({}),getContainer:()=>({clientWidth:width,clientHeight:height}),
      getCenter:()=>({lng:longitude}),project:()=>point,
      querySourceFeatures:()=>[{geometry:{coordinates:[2.17,41.4]},properties:{revision:1,cluster:true,cluster_id:99,count:60}}]}};
  function element(){return {classList:{add(){}},addEventListener(){},setAttribute(){},removeAttribute(){}};}
  vm.createContext(context);vm.runInContext(render+'\nrenderMapMarkers();',context);
  return context;
}
for(const selected of [false,true])for(const width of [320,390,1440])for(const longitude of [2.1699,362.1699,-357.8301]){
  const context=fixture(selected,longitude,width);
  const marker=[...context.markers.values()].find(m=>m.coordinates[0]===tcl.lng&&m.coordinates[1]===tcl.lat);
  assert(marker,'TCL must remain rendered beside the overlapping cluster');
  assert.deepEqual(Array.from(marker.offset),[0,0],'TCL must not move away from Barcelona');
  const cluster=context.markers.get('1:cluster:99');
  assert(cluster,'An overlapping cluster must remain available');
  assert.deepEqual(Array.from(cluster.coordinates),[2.17,41.4]);
  assert(Math.hypot(...cluster.offset)>=52,'The cluster tap target must clear the TCL tap target');
  // Correct old displaced markers without requiring a new page or marker instance.
  marker.offset=[48,72];context.markerOffsets.set(marker,[48,72]);
  vm.runInContext('renderMapMarkers();',context);
  assert.deepEqual(Array.from(marker.offset),[0,0]);
}
console.log('PASS: TCL stays anchored to Barcelona beside a colliding cluster, featured and selected, at phone/desktop widths and wrapped world copies. Overlapping cluster targets move aside and existing displaced TCL markers are reset.');
