import test from 'node:test';
import assert from 'node:assert/strict';
import '../dist/profile.js';

const {plantProfile,FloraCatalog}=globalThis;
const traitLabels=profile=>FloraCatalog.labels(profile);
const hex=/^#[0-9a-f]{6}$/i;

// 这一批照片按"花型独特、Pl@ntNet 容易给高置信度"挑选。
const demos=[
  {latin:'Helianthus annuus',photo:'01-sunflower',form:'flower',traits:{petals:20,flowerShape:'daisy',leafShape:'heart',bloom:hex,center:hex},labels:['头状花序']},
  {latin:'Tulipa gesneriana',photo:'02-tulip',form:'flower',traits:{petals:6,flowerShape:'cup',leafShape:'strap'},labels:['6瓣花']},
  {latin:'Iris tectorum',photo:'03-iris',form:'flower',traits:{petals:6,flowerShape:'iris',leafShape:'strap'},labels:['鸢尾形花']},
  {latin:'Hibiscus syriacus',photo:'04-rose-of-sharon',form:'shrub',traits:{petals:5,flowerShape:'trumpet',leafShape:'oval',center:hex},labels:['漏斗形花']},
  {latin:'Hemerocallis fulva',photo:'05-daylily',form:'flower',traits:{petals:6,flowerShape:'trumpet',leafShape:'strap',center:hex},labels:['漏斗形花']},
  {latin:'Lagerstroemia indica',photo:'06-crape-myrtle',form:'shrub',traits:{petals:6,flowerShape:'cup',leafShape:'oval'},labels:['6瓣花']}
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

test('no demo species needs the paid model endpoint',()=>{
  for(const demo of demos){
    const profile=plantProfile({latin:demo.latin,model:{form:'herb',petals:0}});
    assert.equal(profile.source,'species',demo.latin+' must ignore generated models');
  }
});

test('dandelion synonyms still collapse into one catalogue species',()=>{
  assert.equal(FloraCatalog.speciesKey('Taraxacum officinale'),'taraxacum mongolicum');
  assert.equal(FloraCatalog.speciesKey('Taraxacum campylodes'),'taraxacum mongolicum');
});
