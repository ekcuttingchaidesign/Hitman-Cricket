/**
 * The world going quiet around a hundred, or a special stroke's flash.
 *
 * Everything but the batter drains towards grey for the second and a half he
 * holds the bat up, so the one thing left in colour is him. It is done inside
 * each material's own shader rather than as a pass over the finished frame: a
 * pass would grey him too, or need a second render to keep him out, and this
 * is one blend at the end of a shader that already runs. At nought it changes
 * nothing, which is every frame but these.
 */
const mute = (amount: string) => /* glsl */`
  gl_FragColor.rgb = mix(gl_FragColor.rgb,
    vec3(dot(gl_FragColor.rgb, vec3(.2126, .7152, .0722))) * .80 + .04, ${amount} * .9);
`;
/** How grey it is, now: one number for every material that greys. */
export const muting = { value: 0 };
/** A fragment shader that greys by `amount`, at the very end of main, after tone mapping and the colour space: the grey is taken of the colour as it will be seen. */
export const muted = (fragment: string, amount = 'uMute') => `uniform float uMute;\n${fragment.replace(/\}\s*$/, `${mute(amount)}}`)}`;
