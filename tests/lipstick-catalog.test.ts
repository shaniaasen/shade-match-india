import { describe, expect, it } from "vitest";
import { LIPSTICK_PRODUCTS, LIPSTICK_SHADES } from "@/lib/seed-data/lipstick";

function shadesFor(productKey: string): string[] {
  return LIPSTICK_SHADES.filter((shade) => shade.productKey === productKey).map(
    (shade) => shade.displayName
  );
}

describe("lipstick catalog", () => {
  it("seeds all required lipstick products", () => {
    expect(LIPSTICK_PRODUCTS).toHaveLength(14);
    expect(LIPSTICK_PRODUCTS.map((item) => item.name)).toEqual(
      expect.arrayContaining([
        "Gloss Bomb Stix High-Shine Gloss Stick",
        "Superstay Vinyl Ink Liquid Lipstick",
        "New Unlimited Stylo Lipstick",
        "MACximal Matte Mini Lipstick",
        "Matte Revolution",
        "Matte to Last No Transfer Long Lasting Lipstick",
        "Superstay Teddy Tint",
        "Nykaa Cosmetics X Bridgerton Creamy Matte Longwear Lipstick",
        "Kay Beauty x Falguni Shane Peacock Luxe Matte Lipstick",
        "Hydra Creme Lipstick",
        "Matte Liquid Lipstick",
        "Lip Lacquer",
        "Color Riche Satin Lipstick",
        "Infallible Matte Resistance Liquid Lipstick"
      ])
    );
  });

  it("contains all required shade rosters under correct products", () => {
    expect(shadesFor("fenty-gloss-bomb-stix-lipstick")).toEqual([
      "Is It Fu$$y",
      "Riri",
      "High'Biscus",
      "Hot Chocolit",
      "The Mvp",
      "Sp'ice Cold",
      "Fenty Glow",
      "Sorta $elfish",
      "Blaz'D Donut",
      "Two'Lip Kiss"
    ]);

    expect(shadesFor("maybelline-superstay-vinyl-ink-lipstick")).toEqual([
      "Irresistible",
      "Unrivaled",
      "Witty",
      "Wicked",
      "Lippy",
      "Coy",
      "Peachy",
      "Saucy",
      "Tempting",
      "Rogue",
      "Striking",
      "Sultry",
      "Unafraid",
      "Extra",
      "Awestruck",
      "Peppy",
      "Charmed",
      "Red Hot"
    ]);

    expect(shadesFor("kiko-unlimited-stylo-lipstick")).toEqual([
      "04 Vintage Rose",
      "16 Poppy Red",
      "17 Cherry Red",
      "03 Rosy Nude",
      "12 Strawberry Pink",
      "06 Warm Rose",
      "08 Milky Chocolate",
      "24 Burgundy",
      "07 Taupe Brown",
      "09 Rosy Brown",
      "20 Classic Mauve",
      "11 Rosy Mauve",
      "15 Classic Red",
      "13 Fuchsia",
      "14 Orange Red",
      "05 Light Mauve",
      "02 Cappuccino",
      "23 Violet",
      "21 Intense Magenta"
    ]);

    expect(shadesFor("mac-macximal-matte-mini-lipstick")).toEqual([
      "Warm Teddy",
      "D For Danger",
      "Everybody's Heroine",
      "Twig Twist",
      "Diva",
      "Mehr",
      "Forever Curious",
      "Whirl",
      "Chili",
      "Velvet Teddy",
      "Russian Red",
      "Ruby Woo",
      "Cafe Mocha"
    ]);

    expect(shadesFor("charlotte-matte-revolution-lipstick")).toEqual([
      "Pillow Talk Medium",
      "Mrs Kisses",
      "Wedding Belles",
      "Supermodel",
      "Super Fabulous",
      "Red Carpet Red",
      "Pillow Talk",
      "Walk Of No Shame",
      "First Dance",
      "M.I.Kiss",
      "Gracefully Pink"
    ]);

    expect(shadesFor("nykaa-matte-to-last-no-transfer-lipstick")).toEqual([
      "Chai",
      "Madras Kaapi",
      "Bombae",
      "Maharani",
      "Boho",
      "Maithili",
      "Jhumki",
      "Kashi",
      "Gul",
      "Mishti",
      "Rukmini",
      "Janhvi",
      "MumTaj",
      "Kudi",
      "Irish Coffee",
      "Mulled Wine",
      "Wicked Wine",
      "Racy Rose",
      "Coffee Mousse",
      "Regal Ruby",
      "Naughty Nude",
      "Spiced Cabernet",
      "Hot Cocoa",
      "Haute Fudge",
      "Bon Bon"
    ]);

    expect(shadesFor("maybelline-superstay-teddy-tint-lipstick")).toEqual([
      "Knee High",
      "Cool Grunge",
      "Coquettish",
      "July Forever",
      "Baby Tee",
      "Keep It Cozy",
      "Latte To Go",
      "Pinkie Bestie",
      "Skinny Dip",
      "The A",
      "Buffed Out",
      "Coffee Date",
      "End Game",
      "Faux Freckle",
      "Heart Locket",
      "Mascara Tear",
      "Petal Core",
      "Pinky Promise",
      "Tomato Girl",
      "Velvet Choker",
      "Wild At Heart",
      "Ruby Loafers",
      "Talk Later"
    ]);

    expect(shadesFor("nykaa-bridgerton-creamy-matte-lipstick")).toEqual([
      "Sweet Surrender",
      "Queens Pick",
      "Forbidden Love",
      "Full Bloom",
      "Royal Affair",
      "Ballroom Belle",
      "Sultry Scandal",
      "Burning Desire"
    ]);

    expect(shadesFor("kay-fsp-luxe-matte-lipstick")).toEqual([
      "Rani Rose",
      "Champagne Brocade",
      "Runway Showstopper",
      "Chikankari Crush",
      "Peach Zardosi",
      "Blush Zari",
      "Peony Taffeta",
      "Ruby Banarasi",
      "Mulberry Cashmere",
      "Celestial Noor",
      "Crimson Silk",
      "Autumn Drape"
    ]);

    expect(shadesFor("kay-hydra-creme-lipstick")).toEqual([
      "Panache",
      "Dreamer",
      "Sage",
      "Complicated",
      "Seductive",
      "Savvy",
      "Brave",
      "Whimsy",
      "Determined",
      "Verve",
      "Quirky",
      "Proud",
      "Poised",
      "Grace",
      "Rouge",
      "Tomboy",
      "Serene",
      "Soulful",
      "Demure",
      "Fierce"
    ]);

    expect(shadesFor("kay-matte-liquid-lipstick")).toEqual([
      "Embrace",
      "Safe",
      "Soul Mate",
      "Loyal",
      "Panache",
      "Vows",
      "Honour",
      "Treasure",
      "Belong",
      "Humble",
      "Forever",
      "Promise",
      "Friendship",
      "Nurture",
      "Happile Ever After",
      "Togetherness",
      "Love"
    ]);

    expect(shadesFor("elf-lip-lacquer")).toEqual([
      "Wild Rose",
      "Whisper Pink",
      "Clear",
      "Cherry Bomb",
      "Bubbles",
      "Moody",
      "Love Bite"
    ]);

    expect(shadesFor("loreal-color-riche-satin-lipstick")).toEqual([
      "601 Worth It",
      "124 S'il Vous Plait",
      "125 Maison Marais",
      "111 Oui",
      "112 Paris Paris",
      "297 Red Passion",
      "540 Nu Unstoppable",
      "570 Worth It Intense",
      "108 Brun Cuivre",
      "630 Beige A Nu",
      "377 Perfect Red"
    ]);

    expect(shadesFor("loreal-infallible-matte-resistance-lipstick")).toEqual([
      "635 Worth It Medium",
      "115 Snooze Your Alarm",
      "120 Major Crush",
      "150 Lazy Sunday",
      "230 Shopping Spree",
      "240 Road Tripping",
      "245 French Kiss",
      "420 Le Rouge Paris",
      "500 Wine Not",
      "601 Worth It",
      "630 Rose Heat",
      "105 Breakfast In Bed",
      "645 Crush Alert",
      "665 First Move"
    ]);
  });

  it("assigns swatches to all lipstick shades", () => {
    expect(LIPSTICK_SHADES.length).toBeGreaterThan(180);
    for (const shade of LIPSTICK_SHADES) {
      expect(shade.swatchHex).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("does not reuse a placeholder lipstick roster across brands", () => {
    const mac = shadesFor("mac-macximal-matte-mini-lipstick");
    const fenty = shadesFor("fenty-gloss-bomb-stix-lipstick");
    const nykaa = shadesFor("nykaa-matte-to-last-no-transfer-lipstick");

    expect(mac).not.toEqual(fenty);
    expect(fenty).not.toEqual(nykaa);
    expect(mac).not.toEqual(nykaa);
  });
});
