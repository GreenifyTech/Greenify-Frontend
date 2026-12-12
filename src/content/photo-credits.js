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
    artist: "Fernando Losada Rodríguez",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/6/64/Spathiphyllum_wallisii.003_-_Aquarium_Finisterrae.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Spathiphyllum wallisii.003 - Aquarium Finisterrae.jpg",
  },
  'philodendron': {
    artist: "RJ Raawat",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/7/78/Philodendron_Oxycardium_Green_Plant_at_Office_Premises_of_The_Samajh_NGO.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Philodendron Oxycardium Green Plant at Office Premises of The Samajh NGO.jpg",
  },
  'golden-pothos': {
    artist: "Spnq",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/b/b7/Epipremnum_aureum_%28Marble_Queen%29_houseplant_%28cropped%29.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Epipremnum aureum (Marble Queen) houseplant (cropped).png",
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
    artist: "Rajasekhar1961",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://upload.wikimedia.org/wikipedia/commons/1/19/Plants_in_my_Home_garden_2026_August_02.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Plants in my Home garden 2026 August 02.jpg",
  },
  'spider-plant': {
    artist: "Kempoyy",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/2/27/My_own_plant.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "My own plant.jpg",
  },
  'zz': {
    artist: "Dbwolfe",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/b/b9/Zamioculcas_zamiifolia_Chameleon_1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Zamioculcas zamiifolia Chameleon 1.jpg",
  },
  'coco-peat-block-5kg': {
    artist: "Jungle Garden",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    source: "https://www.flickr.com/photos/63405895@N07/23407047301",
    title: "Compressed coco peat",
  },
  'glazed-terracotta-planter': {
    artist: "Made by Mintons",
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Planter_(England),_ca._1880_(CH_18635877).jpg",
    source: "https://commons.wikimedia.org/wiki/File:Planter_(England),_ca._1880_(CH_18635877).jpg",
    title: "Planter (England), ca. 1880 (CH 18635877).jpg",
  },
  'mint-seeds': {
    artist: "Алексей Кабанов",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Mentha_piperita_seeds.JPG",
    title: "Mentha piperita seeds.JPG",
  },
  'perlite-2l': {
    artist: "Ragesoss",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/8/8b/Schultz_Horticultural_Perlite.jpg",
    title: "Schultz Horticultural Perlite.jpg",
  },
  'potting-mix-10l': {
    artist: "karenblakeman",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    source: "https://www.flickr.com/photos/11569642@N00/19796323056",
    title: "Home made potting compost, Lower Lovetts Farm",
  },
  'basil-seeds': {
    artist: "Marjeeva",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Basil_seeds.jpg",
    title: "Basil seeds.jpg",
  },
  'coriander-seeds': {
    artist: "Sanjay Acharya",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Coriander_Seeds.jpg",
    title: "Coriander Seeds.jpg",
  },
  'cucumber-seeds': {
    artist: "Fumikas Sagisavas",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    source: "https://commons.wikimedia.org/wiki/File:Cucumber_seeds.jpg",
    title: "Cucumber seeds.jpg",
  },
  'sunflower-seeds': {
    artist: "Dmitry Makeev",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Sunflower_seeds._img_004.jpg",
    title: "Sunflower seeds. img 004.jpg",
  },
  'watermelon-seeds': {
    artist: "Ranjithkumar Murugesan",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    source: "https://commons.wikimedia.org/wiki/File:WATERMELON_SEEDS.jpg",
    title: "WATERMELON SEEDS.jpg",
  },
  'trigger-mister-500ml': {
    artist: "Theornamentalist",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/9/9e/Wikibooks_planting-water.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Wikibooks planting-water.jpg",
  },
  'pruning-shears': {
    artist: "KoS",
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Secateur_ouvert.jpg",
    source: "https://upload.wikimedia.org/wikipedia/commons/b/b1/Secateur_ouvert.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Secateur ouvert.jpg",
  },
  'seed-dibber': {
    artist: "Gmihail at Serbian Wikipedia",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/3/3c/Steel_straight_dibber.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Steel straight dibber.jpg",
  },
  'terracotta-pot-20cm': {
    artist: "Suavitypeak",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Flower_in_a_clay_pot.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Flower in a clay pot.jpg",
  },
  'garden-gloves': {
    artist: "shrinkin'violet from Bristol, UK",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    source: "https://commons.wikimedia.org/wiki/File:My_trusty_gardening_gloves_%26_secateurs_which_need_a_good_clean_by_the_look_of_them_(8711272274).jpg",
    title: "My trusty gardening gloves & secateurs.jpg",
  },
  'hand-trowel': {
    artist: "User DO'Neil on en.wikipedia",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/c/ca/Trowel.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Trowel.JPG",
  },
  'watering-can-2l': {
    artist: "Santeri Viinam\u00e4ki",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/0/06/Metal_watering_can.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Metal watering can.jpg",
  },
  'seed-tray': {
    artist: "Suyash Dwivedi",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/c/c3/Seeding_tray_with_cocopeat.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Seeding tray with cocopeat.jpg",
  },
  'pruning-saw': {
    artist: "Lisa Ann Yount",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/8/8b/Jaws_%28foldable_saw%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Jaws (foldable saw).jpg",
  },
  'clay-pot-set-3-pieces': {
    artist: "Steven Miller",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    source: "https://upload.wikimedia.org/wikipedia/commons/e/ec/Three_Clay_Pots_%286086902866%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original",
    title: "Three Clay Pots (6086902866).jpg",
  },
};

// Where the photo actually came from, so the credit names the right site.
export const creditSourceName = (credit) => {
  const url = (credit && credit.source) || '';
  if (/flickr\.com/i.test(url)) return 'Flickr';
  if (/wikimedia\.org|wikipedia\.org/i.test(url)) return 'Wikimedia Commons';
  return '';
};

export const photoCredit = (slug) => PHOTO_CREDITS[slug] || null;

export default PHOTO_CREDITS;
