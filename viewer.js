window.viewImage = function(url) {
  const w = window.open("");
  w.document.write(`<img src="${url}" style="width:100%">`);
};

window.viewVideo = function(url) {
  const w = window.open("");
  w.document.write(`<video src="${url}" style="width:100%" controls autoplay></video>`);
};