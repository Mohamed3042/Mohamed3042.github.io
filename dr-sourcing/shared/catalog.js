export const KINDS={shoes:{label:"Shoes",sizeSet:"shoes"},hoodies:{label:"Hoodies",sizeSet:"wear"},jackets:{label:"Jackets",sizeSet:"wear"},apparel:{label:"Apparel",sizeSet:"wear"},bags:{label:"Bags",sizeSet:"one"},jewelry:{label:"Jewelry",sizeSet:"one"}};const ROWS=`
high-top-bone|shoes|High Top|Bone grey|Padded high-top|Kastrel||78|10|.34
low-cherry|shoes|Clean Low|Cherry|Low sneaker|Orvane||68|5|.4
runner-silver|shoes|Silver Runner|Silver mesh|Retro runner|Nordhem||74|11|.61
stack-black|shoes|Triple Stack|Black|Chunky sneaker|Vanthe||120|8|.28
loafer-black|shoes|Penny Loafer|Black|Loafer|Maison Ilve||95|3|.66
low-white|shoes|Clean Low|White|Low sneaker|Orvane||62|15|.55
chelsea-black|shoes|Chelsea Boot|Black suede|Boot|Maison Ilve||130|3|.62
high-top-navy|shoes|High Top|Navy suede|Padded high-top|Kastrel||78|7|.36
skate-moss|shoes|Skate Low|Moss suede|Skate shoe|Tessaro||66|4|.5
low-black|shoes|Clean Low|Black|Low sneaker|Orvane||62|9|.52
canvas-high|shoes|Canvas High|Black and white|Canvas high-top|Tessaro||72|5|.44
runner-cream|shoes|Cream Runner|Cream|Retro runner|Nordhem||74|6|.6
slide-grey|shoes|Soft Slide|Grey|Slide|Nordhem||38|3|.7
stack-paint|shoes|Paint Stack|Lilac and blue|Chunky sneaker|Vanthe||125|4|.22
high-top-cherry|shoes|High Top|Cherry|Padded high-top|Kastrel||78|6|.36
loafer-brown|shoes|Penny Loafer|Brown|Loafer|Maison Ilve||95|2|.66
runner-black|shoes|Night Runner|Black and lilac|Retro runner|Nordhem||74|8|.6
chelsea-sand|shoes|Chelsea Boot|Sand suede|Boot|Maison Ilve||130|3|.62
skate-black|shoes|Skate Low|Black suede|Skate shoe|Tessaro||66|5|.5
slide-black|shoes|Soft Slide|Black|Slide|Nordhem||38|4|.7
canvas-cream|shoes|Canvas High|Cream|Canvas high-top|Tessaro||72|4|.44
hoodie-black|hoodies|Heavy Hoodie|Black|Heavy hoodie|Nordhem||58|12|.66
zip-washed|hoodies|Washed Zip|Washed black|Zip hoodie|Tessaro||64|6|.58
hoodie-lilac|hoodies|Lilac Hoodie|Lilac|Heavy hoodie|Orvane||60|5|.6
set-grey|hoodies|Hoodie Set|Grey|Hoodie set|Nordhem||92|7|.63
hoodie-grey|hoodies|Heavy Hoodie|Heather grey|Heavy hoodie|Nordhem||58|10|.64
puffer-black|jackets|Short Puffer|Gloss black|Puffer|Vanthe||165|8|.38
biker-black|jackets|Biker Jacket|Black leather|Leather jacket|Maison Ilve||190|4|.6
varsity-green|jackets|Varsity|Forest green|Varsity jacket|Kastrel||110|4|.46
shell-silver|jackets|Shell Jacket|Silver|Shell jacket|Nordhem||105|4|.5
denim-washed|jackets|Denim Jacket|Washed blue|Denim jacket|Tessaro||85|2|.62
coat-long|jackets|Wool Coat|Charcoal|Long coat|Maison Ilve||210|2|.64
tee-boxy|apparel|Boxy Tee|White|Boxy tee|Orvane||32|7|.68
longsleeve-cream|apparel|Longsleeve|Cream|Longsleeve|Orvane||42|5|.65
cargo-black|apparel|Cargo Pants|Charcoal|Cargo pants|Tessaro||68|5|.67
jeans-baggy|apparel|Baggy Jeans|Light wash|Baggy jeans|Tessaro||72|5|.66
socks-white|apparel|Crew Socks|White|Socks|Orvane||12|4|.6
cap-black|apparel|Soft Cap|Black|Cap|Kastrel|one|30|3|.48
moon-cream|bags|Moon Bag|Cream leather|Shoulder bag|Maison Ilve||140|6|.42
camera-black|bags|Camera Bag|Black leather|Crossbody|Maison Ilve||120|5|.45
weekender-brown|bags|Weekender|Dark brown|Weekender|Vanthe||185|4|.4
pack-black|bags|Day Pack|Black|Backpack|Nordhem||70|5|.62
tote-black|bags|Soft Tote|Black|Tote|Orvane||88|3|.58
sling-grey|bags|Sling|Slate|Sling bag|Kastrel||64|4|.5
chain-curb|jewelry|Curb Chain|Silver|Chain|Tessaro||78|5|.7
bracelet-ice|jewelry|Ice Bracelet|Clear stones|Bracelet|Vanthe||95|4|.66
ring-signet|jewelry|Signet Ring|Black stone|Ring|Tessaro|ring|52|3|.72
hoops-small|jewelry|Small Hoops|Silver|Earrings|Tessaro||36|2|.74
watch-steel|jewelry|Steel Watch|Black dial|Watch|Vanthe||150|3|.33`;export const CATALOG=ROWS.trim().split(`
`).map(r=>{const[id,kind,name,color,style,brand,sizeSet,price,weight,bare]=r.split("|");return{id,kind,name,color,style,brand,sizeSet:sizeSet||KINDS[kind].sizeSet,img:`img/items/${id}.webp`,note:"",on:!0,at:0,sample:{price:+price,weight:+weight,bare:+bare}}});
