/* City Building Asset Pipeline v115
 * UMD module. Loads local GLB building assets on demand.
 * No asset is enabled until its real file and license are verified.
 */
(function(root,factory){
  var api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.CityBuildingAssetsV115=api;
})(typeof window!=="undefined"?window:null,function(){
  "use strict";
  var LOADER_PATH="GLTFLoader-r128.js?v=115";
  var pendingLoader=null;
  var loaded={};
  function ensureLoader(THREE){
    if(THREE&&THREE.GLTFLoader)return Promise.resolve(THREE.GLTFLoader);
    if(pendingLoader)return pendingLoader;
    if(typeof document==="undefined")return Promise.reject(new Error("GLTFLoader requires a browser document"));
    pendingLoader=new Promise(function(resolve,reject){
      var script=document.createElement("script");
      script.src=LOADER_PATH;
      script.async=true;
      script.onload=function(){
        if(THREE&&THREE.GLTFLoader)resolve(THREE.GLTFLoader);
        else reject(new Error("GLTFLoader script loaded without THREE.GLTFLoader"));
      };
      script.onerror=function(){pendingLoader=null;reject(new Error("Unable to load local GLTFLoader"));};
      document.head.appendChild(script);
    });
    return pendingLoader;
  }
  function validateAsset(asset){
    if(!asset||typeof asset!=="object")throw new TypeError("Building asset config is required");
    if(typeof asset.url!=="string"||!asset.url)throw new TypeError("Building asset URL is required");
    if(asset.url.indexOf("..")>=0||/^https?:/i.test(asset.url))throw new Error("Only repository-local asset URLs are allowed");
    return asset;
  }
  function load(THREE,scene,building,asset){
    validateAsset(asset);
    if(!THREE||!scene||!building) return Promise.reject(new TypeError("THREE, scene and building are required"));
    var key=building.id+"|"+asset.url;
    if(loaded[key])return Promise.resolve(loaded[key]);
    return ensureLoader(THREE).then(function(GLTFLoader){
      return new Promise(function(resolve,reject){
        var loader=new GLTFLoader();
        loader.load(asset.url,function(gltf){
          var model=gltf.scene;
          var scale=Number(asset.scale)||1;
          model.scale.setScalar(scale);
          model.position.set(building.x,Number(asset.y)||0,building.z);
          if(Number.isFinite(asset.rotationY))model.rotation.y=asset.rotationY;
          model.traverse(function(node){
            if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}
          });
          model.userData.cityBuildingId=building.id;
          model.userData.cityAssetUrl=asset.url;
          scene.add(model);
          loaded[key]=model;
          resolve(model);
        },undefined,reject);
      });
    });
  }
  function dispose(model){
    if(!model)return;
    if(model.parent)model.parent.remove(model);
    model.traverse(function(node){
      if(node.geometry)node.geometry.dispose();
      if(node.material){
        (Array.isArray(node.material)?node.material:[node.material]).forEach(function(m){m.dispose();});
      }
    });
    Object.keys(loaded).forEach(function(k){if(loaded[k]===model)delete loaded[k];});
  }
  function status(){return {loader:"Three.js r128 GLTFLoader",loaded:Object.keys(loaded).length,assetPolicy:"local-only"};}
  return {ensureLoader:ensureLoader,load:load,dispose:dispose,status:status,validateAsset:validateAsset};
});
