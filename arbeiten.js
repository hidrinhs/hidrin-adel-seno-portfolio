/* Arbeiten im Portfolio. Reihenfolge hier = Reihenfolge auf der Rolle.
   Bilder: Pfad ab dem Ordner assets/. Auf der Rolle erscheinen die ersten vier Bilder,
   im Ring beim Anklicken alle. */

window.projekte=[
{title:'Ink & Soul',group:'Objekt',category:'Objekt · Sprache · Plakat',summary:'Ein Stuhl aus Fragmenten verschiedener Schriftsysteme.',text:'Sprache, Erinnerung und Form in einem Objekt. Feder und gerissenes Papier verweisen auf die Spuren geschriebener Geschichten. Materialien: Papierrollen, Holz und Schrift.',images:['ink-and-soul-01.webp','ink-and-soul-02.webp','ink-and-soul-03.webp']},
{title:'Zwischen Zeit und Ewigkeit',group:'Raum',category:'Modellbau · Atmosphäre',summary:'Ein Kubus ohne Funktion – nur Atmosphäre, inspiriert von der Sahara.',text:'Eine Sanduhrform verbindet Boden und Decke: der Kreislauf der Zeit. Materialien: Holz, Jute, Seil, Kupfer- und weißer Draht sowie Sand.',images:['zeit-ewigkeit-01.webp']},
{title:'Ordnung und Symmetrie',group:'Raum',category:'Modellbau · Skulptur',summary:'Quader, gespiegelt entlang einer Achse – Ton, dann Finnpappe.',text:'Symmetrie als ordnendes Element im Raum.',images:['symmetrie-01.webp']},
{title:'Spielzeugauto',group:'Objekt',category:'Objekt · Inszenierung',summary:'Spielzeugautos aus Holz, inszeniert auf grünem Grund.',text:'',images:['spielzeugauto-01.webp','spielzeugauto-02.webp','spielzeugauto-03.webp','spielzeugauto-04.webp']},
{title:'Beneath the Surface',group:'Objekt',category:'Keramik · Material',summary:'Glasierte Keramik zwischen Gefäß, Körper und Landschaft.',text:'Risse als Spuren von Wachstum. Die Objekte entstehen mit Platten-, Wulst- und Daumentechnik.',images:['keramik-01.webp']},
{title:'Abstrakte Malerei',group:'Kunst',category:'Acryl · Papier · Leinwand',summary:'Zwischen Geste, Farbfeld und Linie.',text:'Acryl auf Papier und Leinwand. Rot, Pink, Grün und Blau in immer neuen Spannungen.',images:['malerei-01.webp','malerei-02.webp','malerei-03.webp','malerei-04.webp','malerei-05.webp','malerei-06.webp','malerei-07.webp','malerei-08.webp','malerei-09.webp','malerei-10.webp','malerei-11.webp','malerei-12.webp']}
];
// Pfade mit Leerzeichen und Klammern sicher in URLs umwandeln
window.A=f=>'assets/'+f.split('/').map(encodeURIComponent).join('/');

