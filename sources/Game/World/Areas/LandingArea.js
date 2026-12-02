import * as THREE from 'three/webgpu'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { color, float, Fn, instancedArray, mix, normalWorld, positionGeometry, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl'
import { Inputs } from '../../Inputs/Inputs.js'
import { InteractivePoints } from '../../InteractivePoints.js'
import { Area } from './Area.js'
import gsap from 'gsap'
import { MeshDefaultMaterial } from '../../Materials/MeshDefaultMaterial.js'

export class LandingArea extends Area
{
    constructor(model)
    {
        super(model)

        this.localTime = uniform(0)

        this.setLetters()
        this.setKiosk()
        this.setControls()
        this.setBonfire()
        this.setAchievement()
    }

    setLetters()
    {
        const references = this.references.items.get('letters')
        if(!references || references.length === 0)
            return

        // Capture original title placement, orientation and palette material
        let sumX = 0
        let sumZ = 0
        let minY = Infinity
        const letterMaterial = references[0].material
        const baseQuat = references[0].quaternion.clone()

        for(const reference of references)
        {
            sumX += reference.position.x
            sumZ += reference.position.z
            const box = new THREE.Box3().setFromObject(reference)
            if(box.min.y < minY)
                minY = box.min.y

            reference.visible = false
            const physical = reference.userData.object?.physical
            if(physical)
            {
                physical.body.setEnabled(false)
                physical.body.setTranslation({ x: 0, y: -100, z: 0 }, false)
            }
        }

        const center = new THREE.Vector3(
            sumX / references.length,
            isFinite(minY) ? minY : 0,
            sumZ / references.length
        )

        // Generate knockable 3D "OPUSGEEKS" letters using OpusGeeks logo gradient (purple -> royal blue -> cyan)
        const opusMaterial = new MeshDefaultMaterial({
            colorNode: mix(
                color(0x5b2c82),
                color(0x00aeef),
                positionGeometry.y.div(1.15).add(0.5).clamp(0, 1)
            )
        })
        const loader = new FontLoader()
        loader.load('./fonts/helvetiker_bold.typeface.json', (font) =>
        {
            const word = 'OPUSGEEKS'
            const letterSize = 1.15
            const letterDepth = 0.42
            const letterGap = 0.14

            const glyphs = []
            let totalWidth = 0

            for(const char of word)
            {
                const geom = new TextGeometry(char, {
                    font,
                    size: letterSize,
                    depth: letterDepth,
                    curveSegments: 8,
                    bevelEnabled: true,
                    bevelThickness: 0.04,
                    bevelSize: 0.03,
                    bevelOffset: 0,
                    bevelSegments: 3
                })
                // WebGPURenderer requires indexed geometry when sharing MeshDefaultMaterial pipeline
                if(!geom.index)
                {
                    const count = geom.attributes.position.count
                    const indices = new Uint32Array(count)
                    for(let i = 0; i < count; i++)
                        indices[i] = i
                    geom.setIndex(new THREE.BufferAttribute(indices, 1))
                }
                geom.computeBoundingBox()
                const bb = geom.boundingBox
                const size = new THREE.Vector3()
                const geoCenter = new THREE.Vector3()
                bb.getSize(size)
                bb.getCenter(geoCenter)
                geom.translate(-geoCenter.x, -geoCenter.y, -geoCenter.z)

                glyphs.push({ geom, size })
                totalWidth += size.x + letterGap
            }
            totalWidth -= letterGap

            const rightAxis = new THREE.Vector3(1, 0, 0).applyQuaternion(baseQuat)
            let cursor = -totalWidth * 0.5

            for(const { geom, size } of glyphs)
            {
                const localX = cursor + size.x * 0.5
                cursor += size.x + letterGap

                const pos = center.clone().addScaledVector(rightAxis, localX)
                pos.y = center.y + size.y * 0.5

                const mesh = new THREE.Mesh(geom, opusMaterial)
                const object = this.game.objects.add(
                    {
                        model: mesh,
                        updateMaterials: false,
                        castShadow: true,
                        receiveShadow: true,
                    },
                    {
                        type: 'dynamic',
                        position: pos,
                        rotation: baseQuat,
                        sleeping: true,
                        mass: 1,
                        colliders: [
                            {
                                shape: 'cuboid',
                                parameters: [size.x * 0.5, size.y * 0.5, size.z * 0.5]
                            }
                        ]
                    }
                )

                if(object.physical)
                {
                    object.physical.colliders[0].setActiveEvents(this.game.RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS)
                    object.physical.colliders[0].setContactForceEventThreshold(5)
                    object.physical.onCollision = (force, position) =>
                    {
                        this.game.audio.groups.get('hitBrick').playRandomNext(force, position)
                    }
                }
            }
        })
    }

    setKiosk()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('kioskInteractivePoint')[0].position,
            'Map',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.modals.open('map')
                // interactivePoint.hide()
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )

        // this.game.map.items.get('map').events.on('close', () =>
        // {
        //     interactivePoint.show()
        // })
    }

    setControls()
    {
        // Interactive point
        const interactivePoint = this.game.interactivePoints.create(
            this.references.items.get('controlsInteractivePoint')[0].position,
            'Controls',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.inputs.interactiveButtons.clearItems()
                this.game.menu.open('controls')
                interactivePoint.hide()
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )

        // Menu instance
        const menuInstance = this.game.menu.items.get('controls')

        menuInstance.events.on('close', () =>
        {
            interactivePoint.show()
        })

        menuInstance.events.on('open', () =>
        {
            if(this.game.inputs.mode === Inputs.MODE_GAMEPAD)
                menuInstance.tabs.goTo('gamepad')
            else if(this.game.inputs.mode === Inputs.MODE_MOUSEKEYBOARD)
                menuInstance.tabs.goTo('mouse-keyboard')
            else if(this.game.inputs.mode === Inputs.MODE_TOUCH)
                menuInstance.tabs.goTo('touch')
        })
    }

    setBonfire()
    {
        const position = this.references.items.get('bonfireHashes')[0].position

        // Particles
        let particles = null
        {
            const emissiveMaterial = this.game.materials.getFromName('emissiveOrangeRadialGradient')
    
            const count = 30
            const elevation = uniform(5)
            const positions = new Float32Array(count * 3)
            const scales = new Float32Array(count)
    
    
            for(let i = 0; i < count; i++)
            {
                const i3 = i * 3
    
                const angle = Math.PI * 2 * Math.random()
                const radius = Math.pow(Math.random(), 1.5) * 1
                positions[i3 + 0] = Math.cos(angle) * radius
                positions[i3 + 1] = Math.random()
                positions[i3 + 2] = Math.sin(angle) * radius
    
                scales[i] = 0.02 + Math.random() * 0.06
            }
            
            const positionAttribute = instancedArray(positions, 'vec3').toAttribute()
            const scaleAttribute = instancedArray(scales, 'float').toAttribute()
    
            const material = new THREE.SpriteNodeMaterial()
            material.outputNode = emissiveMaterial.outputNode
    
            const progress = float(0).toVar()
    
            material.positionNode = Fn(() =>
            {
                const newPosition = positionAttribute.toVar()
                progress.assign(newPosition.y.add(this.localTime.mul(newPosition.y)).fract())
    
                newPosition.y.assign(progress.mul(elevation))
                newPosition.xz.addAssign(this.game.wind.direction.mul(progress))
    
                const progressHide = step(0.8, progress).mul(100)
                newPosition.y.addAssign(progressHide)
                
                return newPosition
            })()
            material.scaleNode = Fn(() =>
            {
                const progressScale = progress.remapClamp(0.5, 1, 1, 0)
                return scaleAttribute.mul(progressScale)
            })()
    
            const geometry = new THREE.CircleGeometry(0.5, 8)
    
            particles = new THREE.Mesh(geometry, material)
            particles.visible = false
            particles.position.copy(position)
            particles.count = count
            this.game.scene.add(particles)
        }

        // Hashes
        {
            const alphaNode = Fn(() =>
            {
                const baseUv = uv(1)
                const distanceToCenter = baseUv.sub(0.5).length()
    
                const voronoi = texture(
                    this.game.noises.voronoi,
                    baseUv
                ).g
    
                voronoi.subAssign(distanceToCenter.remap(0, 0.5, 0.3, 0))
    
                return voronoi
            })()
    
            const material = new MeshDefaultMaterial({
                colorNode: color(0x6F6A87),
                alphaNode: alphaNode,
                hasWater: false,
                hasLightBounce: false
            })
    
            const mesh = this.references.items.get('bonfireHashes')[0]
            mesh.material = material
        }

        // Burn
        const burn = this.references.items.get('bonfireBurn')[0]
        burn.visible = false

        // Interactive point
        this.game.interactivePoints.create(
            this.references.items.get('bonfireInteractivePoint')[0].position,
            'Res(e)t',
            InteractivePoints.ALIGN_RIGHT,
            InteractivePoints.STATE_CONCEALED,
            () =>
            {
                this.game.reset()

                gsap.delayedCall(2, () =>
                {
                    // Bonfire
                    particles.visible = true
                    burn.visible = true
                    this.game.ticker.wait(2, () =>
                    {
                        particles.geometry.boundingSphere.center.y = 2
                        particles.geometry.boundingSphere.radius = 2
                    })

                    // Sound
                    this.game.audio.groups.get('campfire').items[0].positions.push(position)
                })
            },
            () =>
            {
                this.game.inputs.interactiveButtons.addItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            },
            () =>
            {
                this.game.inputs.interactiveButtons.removeItems(['interact'])
            }
        )
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'landing')
        })
        this.events.on('boundingOut', () =>
        {
            this.game.achievements.setProgress('landingLeave', 1)
        })
    }

    update()
    {
        this.localTime.value += this.game.ticker.deltaScaled * 0.1
    }
}