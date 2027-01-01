// Adult Mai, in metres. Standing landmarks follow iMOVE 6-002, standing
// measurements of women 18–64 (median ratios scaled to 1.67 m).
// The hip rotation centre is slightly above the widest part of the hip.
export const mai={
 hip:.844,knee:.452,ankle:.082,waist:1.03,shoulder:1.37,eyes:1.547,
 head:.83,halfShoulder:.164,halfHip:.082,arm:.296,forearm:.242
}
export const femur=mai.hip-mai.knee,tibia=mai.knee-mai.ankle
// Solve the forward knee from the ankle target in the sagittal plane.
// This same pair of lengths is used to place the packed leg meshes.
export function solveStep(ahead,down){
 const d=Math.hypot(ahead,down)
 const joint=(femur*femur+d*d-tibia*tibia)/(2*femur*d)
 const r=Math.atan2(ahead,down)+Math.acos(Math.max(-1,Math.min(1,joint)))
 const shin=Math.atan2(ahead-femur*Math.sin(r),down-femur*Math.cos(r))
 return {r,bend:r-shin}
}
