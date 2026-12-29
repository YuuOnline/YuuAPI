import { Color } from "./Basic Types/Color";


const defaultProceduralSkyMaterial: ProceduralSkyMaterialProperties = {
  topColor: new Color(0.07, 0.48, 0.99),
  topHorizonColor: new Color(0.73, 0.89, 0.94),
  topCurve: 0.15,
  bottomColor: new Color(0.2, 0.42, 0.14),
  bottomHorizonColor: new Color(0.73, 0.89, 0.94),
  bottomCurve: 0.0199,
}

const currentProceduralSkyMaterial: ProceduralSkyMaterialProperties = {
  topColor: defaultProceduralSkyMaterial.topColor,
  topHorizonColor: defaultProceduralSkyMaterial.topHorizonColor,
  topCurve: defaultProceduralSkyMaterial.topCurve,
  bottomColor: defaultProceduralSkyMaterial.bottomColor,
  bottomHorizonColor: defaultProceduralSkyMaterial.bottomHorizonColor,
  bottomCurve: defaultProceduralSkyMaterial.bottomCurve,
}


// Need to rename this to Environment in the future. Also better function names etc.. ick.
export const SkyDome = {
  // ambientLight: {
  //   /**
  //    * Color of the ambient light in the world.
  //    */
  //   baseColor: {
  //     set: (color: Color): boolean => { return Godot.environment.skyDome.ambientLight.baseColor.set(color.r, color.g, color.b); },
  //     get: (): Color | undefined => { const color = Godot.environment.skyDome.ambientLight.baseColor.get(); if (color) { return new Color(color.r, color.g, color.b); } else { return color; } },
  //   },
  //   /**
  //    * Increase or decrease the brightness of the scene. Defaults to 1.
  //    */
  //   energy: {
  //     set: (value: number): boolean => { return Godot.environment.skyDome.ambientLight.energy.set(value); },
  //     get: (): number | undefined => { return Godot.environment.skyDome.ambientLight.energy.get(); },
  //   },
  //   /**
  //    * Allows the sky color to cast colored light on the scene (from above and below).
  //    * Values range from 0 (no contribution) to 1 (max contribution). Defaults to 0.
  //    */
  //   skyColorContribution: {
  //     set: (value: number): boolean => { return Godot.environment.skyDome.ambientLight.skyColorContribution.set(value); },
  //     get: (): number | undefined => { return Godot.environment.skyDome.ambientLight.skyColorContribution.get(); },
  //   },
  //   setToDefaults: setAmbientLightToDefaults,
  // },
  skyMaterial: {
    setProceduralSkyMaterial,
    setToDefaults: setProceduralSkyMaterialToDefaults,
  },
}

// function setAmbientLightToDefaults() {
//   SkyDome.ambientLight.baseColor.set(Color.white);
//   SkyDome.ambientLight.energy.set(1);
//   SkyDome.ambientLight.skyColorContribution.set(0);
// }

/**
 * Updates the Procedural Sky Material, undefined values are left the same.
 * @param topColor Sky Color
 * @param topHorizonColor Best to match bottomHorizonColor
 * @param topCurve How sharply the top and horizon colors fade together
 * @param bottomColor Ground Color
 * @param bottomHorizonColor Best to match topHorizonColor
 * @param bottomCurve How sharply the bottom and horizon colors fade together
 */
function setProceduralSkyMaterial(topColor: Color | undefined, topHorizonColor: Color | undefined, topCurve: number | undefined, bottomColor: Color | undefined, bottomHorizonColor: Color | undefined, bottomCurve: number | undefined) {
  if (topColor) {
    currentProceduralSkyMaterial.topColor = topColor;
  }

  if (topHorizonColor) {
    currentProceduralSkyMaterial.topHorizonColor = topHorizonColor;
  }

  if (topCurve) {
    currentProceduralSkyMaterial.topCurve = topCurve;
  }

  if (bottomColor) {
    currentProceduralSkyMaterial.bottomColor = bottomColor;
  }

  if (bottomHorizonColor) {
    currentProceduralSkyMaterial.bottomHorizonColor = bottomHorizonColor;
  }

  if (bottomCurve) {
    currentProceduralSkyMaterial.bottomCurve = bottomCurve;
  }

  Godot.environment.sky.material.set.procedural(
    currentProceduralSkyMaterial.topColor.r, currentProceduralSkyMaterial.topColor.g, currentProceduralSkyMaterial.topColor.b, currentProceduralSkyMaterial.topColor.a,
    currentProceduralSkyMaterial.topHorizonColor.r, currentProceduralSkyMaterial.topHorizonColor.g, currentProceduralSkyMaterial.topHorizonColor.b, currentProceduralSkyMaterial.topHorizonColor.a,
    currentProceduralSkyMaterial.topCurve,
    currentProceduralSkyMaterial.bottomColor.r, currentProceduralSkyMaterial.bottomColor.g, currentProceduralSkyMaterial.bottomColor.b, currentProceduralSkyMaterial.bottomColor.a,
    currentProceduralSkyMaterial.bottomHorizonColor.r, currentProceduralSkyMaterial.bottomHorizonColor.g, currentProceduralSkyMaterial.bottomHorizonColor.b, currentProceduralSkyMaterial.bottomHorizonColor.a,
    currentProceduralSkyMaterial.bottomCurve,
  );
}

function setProceduralSkyMaterialToDefaults() {
  setProceduralSkyMaterial(defaultProceduralSkyMaterial.topColor, defaultProceduralSkyMaterial.topHorizonColor, defaultProceduralSkyMaterial.topCurve, defaultProceduralSkyMaterial.bottomColor, defaultProceduralSkyMaterial.bottomHorizonColor, defaultProceduralSkyMaterial.bottomCurve);
}


type ProceduralSkyMaterialProperties = {
  topColor: Color,
  topHorizonColor: Color,
  topCurve: number,
  bottomColor: Color,
  bottomHorizonColor: Color,
  bottomCurve: number,
  // coverTextureImageID: number,  // this is also a Texture2D that you can place over the generated sky colors (ie. cloud, star texture )
}