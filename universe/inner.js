// What is inside each world. Layers go from the outside in:
// [name, how far out it starts as drawn (1 = the surface), real depth in words, color, color, kind, temperature, what it is, what is happening there]
// kind: 0 solid rock, 1 slowly creeping rock, 2 liquid metal or lava, 3 gas or squeezed gas, 4 ice, 5 water, 6 glowing plasma, 7 solid metal ball
"use strict";
const INNER = {
  sun: { note: "Light made in the middle needs a very long time to get out.", play: ["light"], layers: [
    ["Boiling layer", 1, "The outer 200,000 km", "#ff8a1e", "#ffd86b", 6, "5,500 °C at the top", "Hot, glowing gas called plasma.", "Giant bubbles of hot plasma rise, cool off and sink again, like soup boiling in a pot."],
    ["Radiation layer", .7, "200,000 to 520,000 km down", "#ffb52e", "#ffe79a", 6, "2 to 7 million °C", "Plasma packed so tightly that light keeps bumping into it.", "Light bounces around in here for about 100,000 years or more before it finds a way out."],
    ["Core", .25, "The middle 175,000 km", "#fff0b8", "#ffffff", 6, "15 million °C", "The Sun's engine.", "Hydrogen is squeezed together into helium. Every second, about 4 million tons of matter turns into light and heat."]] },
  mercury: { field: [.35, 0, 0], play: ["quake", "field"], thin: 1, layers: [
    ["Crust", 1, "Only a few tens of km thick", "#8d8379", "#6d645d", 0, "Up to 430 °C on top", "Old, cratered rock.", "The planet is slowly shrinking as it cools. The crust wrinkles into cliffs up to 3 km high."],
    ["Mantle", .965, "About 400 km thick", "#a35a35", "#7c3f28", 1, "Up to about 1,700 °C", "Hot rock, but a surprisingly thin layer of it.", "A huge crash may have knocked much of Mercury's rock away long ago."],
    ["Liquid core", .83, "Starts about 420 km down", "#ff9a3a", "#d9541c", 2, "Around 1,700 °C or more", "Liquid iron.", "The moving metal makes a weak magnetic field, about 1% as strong as Earth's."],
    ["Solid core", .41, "About 2,000 km wide", "#f5d6a4", "#d9a860", 7, "Hotter still", "A ball of solid iron.", "Mercury's whole core fills about 85% of the planet's width. No other planet has such a big one for its size."]] },
  venus: { play: ["volcano"], thin: 1, layers: [
    ["Crust", 1, "Tens of km thick", "#9a5a2c", "#6f3d1d", 0, "465 °C on top", "Volcanic rock.", "On Earth the crust is broken into moving plates. On Venus it seems to be one unbroken lid."],
    ["Mantle", .965, "About 2,900 km thick", "#c2482a", "#7d2a1c", 1, "Up to a few thousand °C", "Hot rock that creeps very slowly.", "Heat rises in huge plumes and feeds volcanoes. Some of them may still be erupting."],
    ["Core", .52, "Starts about 2,900 km down", "#ffb14a", "#e0701f", 2, "Probably about 5,000 °C", "Iron, probably at least partly liquid.", "Venus has no magnetic field of its own. Scientists are still working out why."]] },
  earth: { field: [1, 11, 0], play: ["quake", "volcano", "field"], thin: 1, layers: [
    ["Crust", 1, "5 to 70 km thick", "#8b7a5c", "#5e5440", 0, "Up to about 1,000 °C at the bottom", "The rock we live on. Compared with Earth, it is as thin as the skin of an apple.", "It is broken into plates that move about as fast as your fingernails grow. That builds mountains and causes earthquakes."],
    ["Mantle", .965, "Goes down to 2,900 km", "#cf4a22", "#85261a", 1, "1,000 to 3,700 °C", "Hot rock. It is solid, but it creeps like very stiff clay.", "Hot rock rises and cooler rock sinks, a few centimeters a year. This slowly pushes the plates around."],
    ["Outer core", .546, "2,900 to 5,150 km down", "#ffa22e", "#e8641a", 2, "4,000 to 5,000 °C", "An ocean of liquid iron and nickel.", "The swirling metal makes Earth's magnetic field, which protects us from the solar wind and points compasses north."],
    ["Inner core", .19, "The middle 1,220 km", "#fff0c4", "#ffcf6a", 7, "About 5,200 °C", "A solid ball of iron and nickel, a bit smaller than the Moon.", "It is about as hot as the surface of the Sun. It stays solid because the pressure is over 3 million times the air pressure you feel."]] },
  moon: { play: ["quake"], thin: 1, layers: [
    ["Crust", 1, "About 40 km thick", "#a3a099", "#7c7973", 0, "120 °C by day, −130 °C at night on top", "Light gray rock, broken by impacts.", "It is thicker on the far side. Nobody is completely sure why."],
    ["Mantle", .965, "Goes down to about 1,250 km", "#6e6a52", "#4c4838", 0, "Up to about 1,400 °C", "Solid rock that moves very little.", "Moonquakes happen here, hundreds of kilometers down. Earth's gravity squeezes and stretches the Moon and sets them off."],
    ["Soft, partly melted rock", .30, "About 1,250 km down", "#b5532b", "#8a3a20", 1, "About 1,400 °C", "Rock that is a little bit melted.", "Apollo moonquake recordings hinted at this layer. NASA found it by studying them again about 40 years later."],
    ["Liquid core", .20, "About 660 km wide", "#ff9d3c", "#dd5f20", 2, "About 1,400 °C", "Liquid iron.", "Billions of years ago, churning in here gave the Moon a magnetic field. It has faded away."],
    ["Solid core", .14, "About 480 km wide", "#f4d7a0", "#dcae68", 7, "About 1,400 °C", "Solid iron.", "This is the tiny heart of the Moon."]] },
  mars: { play: ["quake", "volcano"], thin: 1, layers: [
    ["Crust", 1, "About 24 to 72 km thick at NASA's InSight lander", "#a5532c", "#7a3a20", 0, "About −65 °C on top", "Rusty rock, much older than most of Earth's crust.", "It is one solid shell with no moving plates. That let Olympus Mons grow in one spot until it was huge."],
    ["Mantle", .97, "Goes down to about 1,700 km", "#a84a2a", "#6b2c1c", 1, "Up to about 1,700 °C", "Hot rock that moves slowly.", "NASA's InSight lander listened to more than 1,300 marsquakes, and the waves showed scientists what is down here."],
    ["Liquid core", .50, "Starts about 1,700 km down", "#ff9836", "#d8591c", 2, "Probably over 1,500 °C", "Liquid iron mixed with lighter stuff like sulfur.", "It no longer makes a global magnetic field. Without that shield, the Sun's wind stripped away much of the air."],
    ["Solid core", .18, "About 1,200 km wide", "#f4d5a0", "#dba963", 7, "Not known yet", "A ball of solid metal, if a study from 2025 is right.", "Scientists found signs of it in old marsquake recordings. Others are still checking."]] },
  jupiter: { field: [1.35, 10, 0], play: ["helium", "field"], layers: [
    ["Hydrogen gas", 1, "The outer 10,000 km or so", "#d9b48a", "#b98a5e", 3, "−145 °C at the cloud tops", "Hydrogen and helium that get thicker as you go down. There is no ground.", "The striped winds reach about 3,000 km deep."],
    ["Helium rain", .86, "Around 10,000 km down", "#c98f5a", "#e8c48a", 3, "Around 5,000 °C", "A zone where helium stops mixing with hydrogen.", "Scientists think drops of liquid helium fall like rain here."],
    ["Metallic hydrogen", .80, "Most of the planet", "#7f8fae", "#56648a", 2, "5,000 to 20,000 °C", "Hydrogen squeezed so hard that it acts like liquid metal.", "Electric currents in this layer make the strongest magnetic field of any planet."],
    ["Fuzzy core", .42, "The middle", "#c78a4e", "#e6b878", 2, "About 20,000 °C", "Rock and ice mixed into hydrogen, with no sharp edge.", "NASA's Juno spacecraft found that the core is blurry. A giant crash long ago may have stirred it up."]] },
  io: { play: ["volcano"], thin: 1, layers: [
    ["Crust", 1, "Tens of km thick", "#cdb554", "#96802f", 0, "−130 °C on top, except near lava", "Sulfur frost over hard volcanic rock.", "Over 400 volcanoes poke through it. New lava keeps burying the old surface."],
    ["Hot, mushy mantle", .965, "Most of Io", "#dd4a1c", "#8a2413", 1, "Over 1,200 °C in the melted parts", "Mostly solid rock with pockets of melted rock.", "Jupiter's gravity squeezes and stretches Io on every trip around. All that bending makes the heat. NASA's Juno found that there is no ocean of lava right under the crust."],
    ["Core", .50, "The middle", "#ffb347", "#df7320", 2, "Not known", "Iron, probably mixed with sulfur.", "Io has no magnetic field of its own, so its core may not be churning."]] },
  europa: { play: ["geyser"], thin: 1, layers: [
    ["Ice shell", 1, "Perhaps 15 to 25 km thick", "#e8eef2", "#b9d3e2", 4, "−160 °C on top", "Hard ice made of water.", "Jupiter's gravity bends the shell and cracks it. Those are the long lines you see on the surface."],
    ["Salty ocean", .955, "Perhaps 60 to 150 km deep", "#1d6fb0", "#0c3f78", 5, "About 0 °C", "Liquid salt water, if scientists are right.", "It would hold about twice as much water as all of Earth's oceans. It is one of the best places to look for life."],
    ["Rocky mantle", .88, "Most of Europa", "#8a5a40", "#5f3b2a", 1, "Warm, but not known exactly", "Rock, like the inside of Earth.", "There may be hot springs on the sea floor, where water meets warm rock."],
    ["Core", .38, "The middle", "#f0b060", "#c9762f", 2, "Not known", "Iron.", "NASA's Europa Clipper will arrive in 2030 and help find out more."]] },
  ganymede: { field: [.4, 4, 0], play: ["field"], layers: [
    ["Ice shell", 1, "Perhaps 150 km thick", "#cfd6d8", "#9fb0b8", 4, "−160 °C on top", "Ice made of water, with some rock.", "Bright grooves show where the ice stretched and cracked long ago."],
    ["Hidden ocean", .94, "Perhaps 100 km deep", "#1f6ca8", "#0e4176", 5, "Near freezing", "Salty water between two layers of ice.", "The Hubble telescope found clues to it by watching Ganymede's glowing auroras rock back and forth."],
    ["Deep ice", .89, "Hundreds of km thick", "#8fb4c8", "#6a93ab", 4, "Near freezing, but squeezed solid", "A strange, heavy kind of ice made by huge pressure.", "This ice is denser than water, so it sinks instead of floating."],
    ["Rock", .68, "Goes down to about 1,900 km", "#87563c", "#5b3828", 1, "Hot", "A rocky mantle.", "Heat from the rock slowly leaks up into the ice."],
    ["Iron core", .27, "The middle", "#ffab42", "#dd6a20", 2, "Probably over 1,000 °C", "Iron, at least partly liquid.", "Ganymede is the only moon we know of that makes its own magnetic field."]] },
  callisto: { play: [], layers: [
    ["Icy crust", 1, "Perhaps 100 to 150 km thick", "#7d7468", "#57504a", 4, "−140 °C on average", "Dirty ice, covered in craters.", "Almost nothing has changed here for about 4 billion years."],
    ["Possible ocean", .94, "Not known", "#235f8f", "#123f66", 5, "Near freezing", "Salty water, if it is there.", "The Galileo spacecraft found magnetic clues to a hidden ocean. It is not proven yet."],
    ["Ice and rock mix", .90, "All the way down", "#75695c", "#4d443c", 0, "Not known", "Ice and rock, mixed more and more with rock toward the middle.", "In most big worlds, heavy stuff sank to the center long ago. Callisto never got warm enough to finish sorting itself."]] },
  saturn: { field: [1.1, 0, 0], play: ["helium", "field"], layers: [
    ["Hydrogen gas", 1, "The outer layers", "#e2cb96", "#c4a468", 3, "−140 °C at the cloud tops", "Hydrogen and helium, thicker and hotter as you go down. There is no ground.", "The striped winds reach about 9,000 km deep."],
    ["Helium rain", .66, "Deep inside", "#cfa55f", "#eed9a0", 3, "Thousands of °C", "Drops of helium falling through hydrogen.", "The falling drops give off heat. That may be why Saturn is warmer than sunlight alone can make it."],
    ["Metallic hydrogen and fuzzy core", .58, "The inner 60% of Saturn", "#8a93a8", "#a58a6a", 2, "About 10,000 °C or more", "Metal-like hydrogen with rock and ice mixed in.", "The whole planet wobbles, and that makes tiny waves in the rings. Scientists read those waves to work out how big the fuzzy core is."],
    ["Rock and ice", .22, "The middle", "#b9794a", "#8c5532", 2, "About 10,000 °C or more", "The part with the most rock and ice.", "It probably has no sharp edge either."]] },
  titan: { play: [], thin: 1, layers: [
    ["Ice shell", 1, "Perhaps 50 to 100 km thick or more", "#c9b68e", "#98835c", 4, "−179 °C on top", "Ice as hard as rock, under lakes of liquid methane.", "Titan bends a little as it circles Saturn. That is how scientists learned about its inside."],
    ["Ocean or slush", .955, "Hundreds of km thick", "#2d6f9c", "#5d9ab8", 5, "Near freezing", "Either a deep, salty ocean or icy slush with pockets of water.", "People long thought there was an ocean. In 2025, scientists looked at the Cassini data again and found that slush fits better."],
    ["Rocky core", .80, "About 4,000 km wide", "#7d5a42", "#553b2b", 1, "Warm", "Rock, probably with water trapped inside.", "Warm rock may help make the nitrogen and methane in Titan's air."]] },
  uranus: { field: [.8, 59, .3], play: ["diamonds", "field"], layers: [
    ["Hydrogen and helium", 1, "The outer 5,000 km or so", "#a9dfe2", "#79bcc6", 3, "−200 °C at the cloud tops", "Cold air with a bit of methane, which makes it blue-green.", "The air gets hotter and thicker all the way down."],
    ["Hot, squeezed ices", .80, "Most of the planet", "#3f7f95", "#2a5a78", 5, "Thousands of °C", "Water, ammonia and methane. Scientists call them ices, but here they are a hot, thick liquid.", "Methane may be crushed until its carbon turns into diamonds, which sink like rain."],
    ["Core", .20, "The middle", "#9a6b4b", "#c98a55", 0, "About 5,000 °C", "Probably rock and metal.", "No spacecraft has orbited Uranus, so this is still our best guess."]] },
  neptune: { field: [.7, 47, .5], play: ["diamonds", "field"], layers: [
    ["Hydrogen and helium", 1, "The outer 5,000 km or so", "#6f9fdc", "#4574b8", 3, "−200 °C at the cloud tops", "Cold air with some methane.", "Neptune gives off more than twice the heat it gets from the Sun. That heat may help drive its wild winds."],
    ["Hot, squeezed ices", .80, "Most of the planet", "#2c5f94", "#1c3f70", 5, "Thousands of °C", "Water, ammonia and methane as a hot, thick liquid.", "In lab tests, scientists shocked plastic with lasers and made tiny diamonds. It may rain diamonds in here."],
    ["Core", .22, "The middle", "#9a6b4b", "#c98a55", 0, "About 5,000 °C or more", "Probably rock and metal, a bit heavier than Earth.", "Only one spacecraft, Voyager 2, has ever visited. That was in 1989."]] },
  pluto: { play: [], layers: [
    ["Ice shell", 1, "Perhaps 100 to 200 km thick or more", "#dccbb8", "#a58d7c", 4, "−230 °C on top", "Water ice, with a frosting of frozen nitrogen.", "The nitrogen in Pluto's heart slowly churns, a few centimeters a year. That keeps its surface smooth."],
    ["Possible ocean", .86, "Not known", "#2a6796", "#17456f", 5, "Near freezing", "Cold water with something like antifreeze in it, if it is there.", "Cracks on the surface look like Pluto swelled up, as if water inside is slowly freezing."],
    ["Rocky core", .72, "About 1,700 km wide", "#7a5a48", "#523b2f", 0, "Warm", "Rock.", "Weak radioactivity in the rock makes a little heat."]] },
};
