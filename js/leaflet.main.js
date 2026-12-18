var CCX_GlobalNodeMap = (function () {
  var markerClusters = null;
  var myIcon = null;
  var map = null;

  function Initialize() {
    var self = this;
  }

  Initialize.destroy = function () {
    if (map) {
      map.remove();
      map = null;
    }
    markerClusters = null;
  };

  Initialize.load = function (container, callback) {
    if (map && map.getContainer() !== document.getElementById(container)) {
      Initialize.destroy();
    }

    if (!map) {
      map = L.map(container, {
        center: [10.0, 5.0],
        minZoom: 2,
        zoom: 2
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        subdomains: ['a', 'b', 'c']
      }).addTo(map);

      myIcon = L.icon({
        iconUrl: 'img/pin24.png',
        iconRetinaUrl: 'img/pin48.png',
        iconSize: [29, 24],
        iconAnchor: [9, 21],
        popupAnchor: [0, -14]
      });

      var mapTypeControl = L.Control.extend({
        options: {
          position: 'topleft'
        },

        onAdd: function (map) {
          var container = L.DomUtil.create('div', 'leaflet-control-fullscreen leaflet-bar leaflet-control');
          var mapType = 0;

          container.style.backgroundColor = 'white';
          container.style.backgroundImage = "url(img/cluster.png)";
          container.style.backgroundSize = "30px 30px";
          container.style.cursor = "pointer";
          container.style.width = '35px';
          container.style.height = '35px';

          container.onclick = function () {
            if (mapType == 0) {
              markerClusters.disableClustering();
              mapType = 1;
            } else {
              markerClusters.enableClustering();
              mapType = 0;
            }
          }

          return container;
        }
      });

      markerClusters = L.markerClusterGroup();
      map.addControl(new mapTypeControl());
      map.addControl(new L.Control.Fullscreen());
    }

    $.getJSON("https://explorer.conceal.network/services/nodes/geodata", function (data) {
      if (!map) {
        return;
      }

      $("#nodesNumber").html("(" + data.length + " online)");

      if (markerClusters) {
        markerClusters.clearLayers();
        map.removeLayer(markerClusters);
      }

      for (var i = 0; i < data.length; ++i) {
        if (data[i].geoData) {
          var popup = '<b>city:</b> ' + data[i].geoData.city + '<br/>' +
            '<b>region:</b> ' + data[i].geoData.region + '<br/>' +
            '<b>country:</b> ' + data[i].geoData.country;

          var m = L.marker([data[i].geoData.ll[0], data[i].geoData.ll[1]], { icon: myIcon }).bindPopup(popup);
          markerClusters.addLayer(m);
        }
      }

      map.addLayer(markerClusters);
      callback(true);
    }).fail(function () {
      callback(false);
    });
  };


  return Initialize;
})();