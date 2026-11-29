import test from 'node:test';
import assert from 'node:assert/strict';
import '../dist/profile.js';

const {plantProfile,FloraCatalog}=globalThis;
const traitLabels=profile=>FloraCatalog.labels(profile);
const hex=/^#[0-9a-f]{6}$/i;

// 七张演示照片对应的学名（Pl@ntNet 的实际返回形式）。
const demos=[
  {latin:'Bellis perennis',photo:'01-daisy',form:'flower',traits:{petals:16,flowerShape:'daisy',leafShape:'spoon',bloom:hex,center:hex},labels:['头状花序']},
  {latin:'Ginkgo biloba',photo:'02-ginkgo',form:'tree',traits:{leafShape:'fan',leaf:hex},labels:['扇形叶']},
  {latin:'Magnolia denudata',photo:'03-yulan',form:'tree',traits:{petals:9,flowerShape:'cup',bloom:hex},labels:['9瓣花']},
  {latin:'Taraxacum officinale',photo:'04-dandelion',form:'flower',traits:{petals:24,flowerShape:'daisy',bloom:hex,center:hex},labels:['头状花序']},
  {latin:'Orychophragmus violaceus',photo:'05-february-orchid',form:'flower',traits:{petals:4,flowerShape:'cross',bloom:hex},labels:['4瓣十字形花']},
  {latin:'Acer palmatum',photo:'06-maple',form:'tree',traits:{leafShape:'palmate',crownShape:'spreading'},labels:['掌状裂叶']},
  {latin:'Rosa chinensis',photo:'07-rose',form:'shrub',traits:{flowerShape:'double',leafCompound:'pinnate'},labels:['重瓣花']}
];

test('every demo photo resolves to a curated specimen, never an AI placeholder',()=>{
  for(const demo of demos){
    const entry=FloraCatalog.lookup(demo.latin);
    assert.ok(entry,'no catalogue entry for '+demo.latin);
    assert.equal(entry.level,'species',demo.latin+' should be a species entry');
    const profile=plantProfile({latin:demo.latin});
    assert.equal(profile.source,'species',demo.latin+' should render the curated model');
    assert.equal(profile.form,demo.form,demo.latin+' form');
    for(const [field,expected] of Object.entries(demo.traits)){
      if(expected===hex)assert.match(profile[field]||'',hex,`${demo.latin} ${field} should be a colour`);
      else assert.equal(profile[field],expected,`${demo.latin} ${field}`);
    }
    for(const label of demo.labels)assert.ok(traitLabels(profile).includes(label),`${demo.latin} should label ${label}`);
  }
});

test('dandelion synonyms collapse into the same catalogue species',()=>{
  assert.equal(FloraCatalog.speciesKey('Taraxacum officinale'),'taraxacum mongolicum');
  assert.equal(FloraCatalog.speciesKey('Taraxacum campylodes'),'taraxacum mongolicum');
  assert.equal(FloraCatalog.speciesKey('Taraxacum mongolicum'),'taraxacum mongolicum');
  // 同一物种不应因为识别结果的学名不同而被重复计数。
  assert.equal(plantProfile({latin:'Taraxacum officinale'}).name,plantProfile({latin:'Taraxacum mongolicum'}).name);
});

test('no demo species needs the paid model endpoint',()=>{
  for(const demo of demos){
    const profile=plantProfile({latin:demo.latin,model:{form:'herb'}});
    assert.equal(profile.source,'species',demo.latin+' must ignore generated models');
  }
});
