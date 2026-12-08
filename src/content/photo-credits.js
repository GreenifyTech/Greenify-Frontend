// Where each product photo comes from. Every file is openly licensed, and the
// product page names the photographer and the licence next to the picture.
// The label on the page says the photo shows the species, not the exact plant
// that ships, because it does.

const PHOTO_CREDITS = {
  'aloe-vera': {
    artist: "Krzysztof Ziarnek, Kenraiz",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/0/0d/Aloe_vera_kz05.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Aloe vera kz05.jpg",
  },
  'areca-palm': {
    artist: "Juan Carlos Fonseca Mata",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/3/35/Dypsis_lutescens_%28Family_Arecaceae%29_-_leaves.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Dypsis lutescens (Family Arecaceae) - leaves.jpg",
  },
  'cactus': {
    artist: "Johann Jaritz",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/6/64/Klagenfurt_Botanischer_Garten_Echinocactus_grusonii_21062016_2808.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Klagenfurt Botanischer Garten Echinocactus grusonii 21062016 2808.jpg",
  },
  'calathea': {
    artist: "Dinkun Chen",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/b/be/Goeppertia_orbifolia_in_China_%283%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Goeppertia orbifolia in China (3).jpg",
  },
  'dracaena': {
    artist: "Dinkun Chen",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/5/5a/Dracaena_reflexa_%27Song_of_Jamaica%27_in_China_%285%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Dracaena reflexa 'Song of Jamaica' in China (5).jpg",
  },
  'fan-palm': {
    artist: "Michael Rivera",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/4/48/Coastal_Georgia_Botanical_Gardens%2C_Lady_Palm_Rhapis_excelsa.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Coastal Georgia Botanical Gardens, Lady Palm Rhapis excelsa.jpg",
  },
  'fiddle-leaf': {
    artist: "Mokkie",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Fiddle_leaf_fig_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Fiddle leaf fig 2.jpg",
  },
  'monstera': {
    artist: "Princesleaf",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/4/4b/HK_SW_Leaves_with_holes.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "HK SW Leaves with holes.JPG",
  },
  'peace-lily': {
    artist: "Biswarup Ganguly",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/9/9d/Spathiphyllum_-_Alipore_-_Kolkata_2013-02-10_4654.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Spathiphyllum - Alipore - Kolkata 2013-02-10 4654.JPG",
  },
  'philodendron': {
    artist: "Krzysztof Ziarnek, Kenraiz",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/d/dd/Philodendron_hederaceum_kz1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Philodendron hederaceum kz1.jpg",
  },
  'pothos': {
    artist: "Spnq",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/b/b7/Epipremnum_aureum_%28Marble_Queen%29_houseplant_%28cropped%29.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Epipremnum aureum (Marble Queen) houseplant (cropped).png",
  },
  'rose': {
    artist: "Rjcastillo",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Rosa_%27Iceberg%27_Trepador.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Rosa 'Iceberg' Trepador.jpg",
  },
  'snake-plant': {
    artist: "Fanti Salms",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Dracaena_Trifasciata_Plant.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Dracaena Trifasciata Plant.jpg",
  },
  'spider-plant': {
    artist: "Kempoyy",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/2/27/My_own_plant.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "My own plant.jpg",
  },
  'zz': {
    artist: "Chimoridan",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/4/43/Zdj%C4%99cie_produktowe_packshot_-_kwiat_w_ozdobnej_doniczce.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Zdj\u0119cie produktowe packshot - kwiat w ozdobnej doniczce.jpg",
  },
};

export const photoCredit = (slug) => PHOTO_CREDITS[slug] || null;

export default PHOTO_CREDITS;
