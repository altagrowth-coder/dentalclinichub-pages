/* Phone action bar: appears once the hero has gone, steps aside for the video, the closing offer and the footer. */
(function(){
var bar=document.querySelector('.mbar');if(!bar||!('IntersectionObserver' in window))return;
var seen=new Set(),io=new IntersectionObserver(function(es){
 es.forEach(function(e){e.isIntersecting?seen.add(e.target):seen.delete(e.target)});
 bar.classList.toggle('show',!seen.size);
});
['.hero','.video','.ctabox','footer'].forEach(function(s){var e=document.querySelector(s);if(e){seen.add(e);io.observe(e)}});
})();
