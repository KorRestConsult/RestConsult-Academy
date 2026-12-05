/* Only product.html loads this namespace. The original demonstration keys remain untouched. */
(function(){
  'use strict';
  const prefix='korrest-lipa:v1:';
  const proto=Storage.prototype;
  const get=proto.getItem, set=proto.setItem, remove=proto.removeItem;
  const key=k=>prefix+String(k);
  proto.getItem=function(k){return get.call(this,key(k))};
  proto.setItem=function(k,v){return set.call(this,key(k),v)};
  proto.removeItem=function(k){return remove.call(this,key(k))};
  // Guided mode is intentionally unavailable inside this independent workspace.
  localStorage.setItem('ra-tour:optout','1');
  sessionStorage.removeItem('ra-guide-waiter-active');
})();
