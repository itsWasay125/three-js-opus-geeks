import * as THREE from 'three/webgpu'

const text = `
 ██████╗ ██████╗ ██╗   ██╗███████╗ ██████╗ ███████╗███████╗██╗  ██╗███████╗
██╔═══██╗██╔══██╗██║   ██║██╔════╝██╔════╝ ██╔════╝██╔════╝██║ ██╔╝██╔════╝
██║   ██║██████╔╝██║   ██║███████╗██║  ███╗█████╗  █████╗  █████╔╝ ███████╗
██║   ██║██╔═══╝ ██║   ██║╚════██║██║   ██║██╔══╝  ██╔══╝  ██╔═██╗ ╚════██║
╚██████╔╝██║     ╚██████╔╝███████║╚██████╔╝███████╗███████╗██║  ██╗███████║
 ╚═════╝ ╚═╝      ╚═════╝ ╚══════╝ ╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝╚══════╝

╔═ OpusGeeks ═══════════╗
║ Welcome to the OpusGeeks 3D WebGL / WebGPU experience!
║ Digital Product, Web, Mobile App, UI/UX & AI Engineering Studio.
╚═══════════════════════╝

╔═ Links ═══════════════╗
║ Website   ⇒ https://opusgeeks.com/
║ Portfolio ⇒ https://opusgeeks.com/portfolio/
║ Apps      ⇒ https://opusgeeks.com/app-development/
║ Web Dev   ⇒ https://opusgeeks.com/web-development/
║ UI/UX     ⇒ https://opusgeeks.com/ux-ui-design/
╚═══════════════════════╝

╔═ Hubs ════════════════╗
║ Headquarters ⇒ Pembroke Pines, Florida, USA
║ Engineering  ⇒ Karachi, Pakistan
╚═══════════════════════╝

╔═ Debug ═══════════════╗
║ Add #debug at the end of the URL and reload to open debug tools.
║ Press [V] to toggle the free camera.
╚═══════════════════════╝

╔═ Tech Stack ══════════╗
║ 3D Engine ⇒ Three.js WebGPU / TSL (release: ${THREE.REVISION})
║ Physics   ⇒ Rapier (https://rapier.rs/)
║ Audio     ⇒ Howler.js (https://howlerjs.com/)
╚═══════════════════════╝
`
let finalText = ''
let finalStyles = []
const stylesSet = {
    letter: 'color: #ffffff; font: 400 1em monospace;',
    pipe: 'color: #00AEEF; font: 400 1em monospace;',
}
let currentStyle = null
for(let i = 0; i < text.length; i++)
{
    const char = text[i]
    const isLetter = char.match(/[█\n ]/)
    const style = isLetter ? stylesSet.letter : stylesSet.pipe
    
    if(style !== currentStyle)
    {
        currentStyle = style
        finalText += `%c`
        finalStyles.push(style)
    }

    finalText += char
}

export default [
    finalText,
    ...finalStyles
]
