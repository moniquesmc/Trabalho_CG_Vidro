/**
 * Trabalho de Computação Gráfica: Reflexo e Transparência em Vidro
 * 
 * Implementação de efeito de vidro escuro com reflexo e transparência usando WebGL/GLSL
 * 
 * Técnicas utilizadas:
 * - Multi-pass rendering com framebuffers (como shadow map)
 * - Clipping planes para separar objetos na reflexão
 * - Efeito Fresnel para reflexão baseada no ângulo de visão
 * - Câmera flyby
 * - Texturas procedurais em todos os objetos
 */

// ==================== VARIÁVEIS GLOBAIS ====================
let gl;
let canvas;

// Shaders e programas
let objectProgram;
let glassProgram;

// Buffers e geometrias
let cubeBuffers;
let sphereBuffers;
let glassPlaneBuffers;
let floorBuffers;

// Texturas procedurais
let cubeTexture;
let floorTexture;
let glassTexture;

// Framebuffers para multi-pass rendering
let reflectionFBO;
let sceneFBO;

// Matrizes
let projectionMatrix = mat4.create();
let viewMatrix = mat4.create();
let modelMatrix = mat4.create();

// Câmera flyby
const camera = {
    position: vec3.fromValues(0, 2, 8),
    front: vec3.fromValues(0, 0, -1),
    up: vec3.fromValues(0, 1, 0),
    right: vec3.fromValues(1, 0, 0),
    yaw: -90,
    pitch: 0,
    speed: 5.0,
    sensitivity: 0.1,
    isPointerLocked: false
};

// Controles de movimento
const keys = {
    w: false, a: false, s: false, d: false,
    q: false, e: false, shift: false
};

// Parâmetro do vidro (uniform ajustável) - APENAS TRANSPARÊNCIA
const glassParams = {
    transparency: 0.5
};

// Luz
const light = {
    position: vec3.fromValues(5, 10, 5)
};

// FPS counter
let lastTime = 0;
let frameCount = 0;
let fps = 0;

// Posição do plano de vidro (Z = 0)
const GLASS_PLANE_Z = 0;

// ==================== INICIALIZAÇÃO ====================
function init() {
    canvas = document.getElementById('canvas');
    gl = canvas.getContext('webgl', { 
        antialias: true,
        stencil: true,
    });
    
    if (!gl) {
        alert('WebGL não suportado!');
        return;
    }
    
    resizeCanvas();
    
    // Inicializar shaders
    objectProgram = createShaderProgram('object-vertex-shader', 'object-fragment-shader');
    glassProgram = createShaderProgram('glass-vertex-shader', 'glass-fragment-shader');
    
    if (!objectProgram || !glassProgram) {
        console.error('Falha ao criar shaders');
        return;
    }
    
    // Criar geometrias
    cubeBuffers = createCube();
    sphereBuffers = createSphere(32, 32);
    glassPlaneBuffers = createGlassPlane(6, 6);
    floorBuffers = createFloorPlane(30, 30);

    // --- CARREGANDO IMAGENS LOCAIS ---
    cubeTexture = loadTexture('imagem 2.jpg'); 
    glassTexture = loadTexture('texturavidro.jpg');
    sphereTexture = createMarbleTexture(256, 256);
    floorTexture = createTileTexture(512, 512);
    
    // Criar framebuffers para multi-pass rendering
    createFramebuffers();
    
    // Configurar controles
    setupControls();
    setupUIControls();
    
    // Configurar WebGL
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.02, 0.02, 0.05, 1.0);
    
    // Iniciar loop de renderização
    requestAnimationFrame(render);
}

function createFramebuffers() {
    // Deletar buffers antigos se houver redimensionamento de tela
    if (reflectionFBO) {
        gl.deleteFramebuffer(reflectionFBO.fbo);
        gl.deleteTexture(reflectionFBO.texture);
    }
    if (sceneFBO) {
        gl.deleteFramebuffer(sceneFBO.fbo);
        gl.deleteTexture(sceneFBO.texture);
    }

    // Cria os buffers vazios que receberão o desenho do reflexo e da cena
    reflectionFBO = createFramebuffer();
    sceneFBO = createFramebuffer();
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    
    mat4.perspective(projectionMatrix, 
        Math.PI / 4, 
        canvas.width / canvas.height, 
        0.1, 
        100.0
    );
    
    // Recriar framebuffers com novo tamanho
    if (reflectionFBO) {
        createFramebuffers();
    }
}

// ==================== SHADERS ====================
function createShaderProgram(vertexId, fragmentId) {
    const vertexSource = document.getElementById(vertexId).textContent;
    const fragmentSource = document.getElementById(fragmentId).textContent;
    
    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    
    if (!vertexShader || !fragmentShader) {
        return null;
    }
    
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('Erro ao linkar programa:', gl.getProgramInfoLog(program));
        return null;
    }
    
    // Cachear locações de atributos e uniforms
    program.attribs = {
        position: gl.getAttribLocation(program, 'aPosition'),
        normal: gl.getAttribLocation(program, 'aNormal'),
        texCoord: gl.getAttribLocation(program, 'aTexCoord')
    };
    
    program.uniforms = {};
    const numUniforms = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < numUniforms; i++) {
        const info = gl.getActiveUniform(program, i);
        program.uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
    
    return program;
}

function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Erro ao compilar shader:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    
    return shader;
}
//Texturas função
function loadTexture(url) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);

    // Coloca um pixel temporário (cinza) para que o WebGL não dê erro antes da imagem carregar
    const tempPixel = new Uint8Array([100, 100, 100, 255]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, tempPixel);

    const image = new Image();
    image.onload = function() {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

        // Configurações para imagens locais
        if (isPowerOf2(image.width) && isPowerOf2(image.height)) {
            gl.generateMipmap(gl.TEXTURE_2D);
        } else {
            // Se a imagem não for potência de 2 (ex: 512x512), usamos CLAMP e LINEAR
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
    };
    image.src = url;
    return texture;
}

function isPowerOf2(value) {
    return (value & (value - 1)) === 0;
}

// ==================== GEOMETRIAS ====================
function createCube() {
    const positions = [
        // Front face
        -1, -1,  1,   1, -1,  1,   1,  1,  1,  -1,  1,  1,
        // Back face
         1, -1, -1,  -1, -1, -1,  -1,  1, -1,   1,  1, -1,
        // Top face
        -1,  1,  1,   1,  1,  1,   1,  1, -1,  -1,  1, -1,
        // Bottom face
        -1, -1, -1,   1, -1, -1,   1, -1,  1,  -1, -1,  1,
        // Right face
         1, -1,  1,   1, -1, -1,   1,  1, -1,   1,  1,  1,
        // Left face
        -1, -1, -1,  -1, -1,  1,  -1,  1,  1,  -1,  1, -1
    ];
    
    const normals = [
        // Front
        0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
        // Back
        0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
        // Top
        0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
        // Bottom
        0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0,
        // Right
        1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
        // Left
        -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0
    ];
    
    const texCoords = [
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1
    ];
    
    const indices = [
        0, 1, 2,  0, 2, 3,
        4, 5, 6,  4, 6, 7,
        8, 9, 10, 8, 10, 11,
        12, 13, 14, 12, 14, 15,
        16, 17, 18, 16, 18, 19,
        20, 21, 22, 20, 22, 23
    ];
    
    return createBuffers(positions, normals, texCoords, indices);
}

function createSphere(latBands, longBands) {
    const positions = [];
    const normals = [];
    const texCoords = [];
    const indices = [];
    
    for (let lat = 0; lat <= latBands; lat++) {
        const theta = lat * Math.PI / latBands;
        const sinTheta = Math.sin(theta);
        const cosTheta = Math.cos(theta);
        
        for (let long = 0; long <= longBands; long++) {
            const phi = long * 2 * Math.PI / longBands;
            const sinPhi = Math.sin(phi);
            const cosPhi = Math.cos(phi);
            
            const x = cosPhi * sinTheta;
            const y = cosTheta;
            const z = sinPhi * sinTheta;
            
            positions.push(x, y, z);
            normals.push(x, y, z);
            texCoords.push(long / longBands, lat / latBands);
        }
    }
    
    for (let lat = 0; lat < latBands; lat++) {
        for (let long = 0; long < longBands; long++) {
            const first = lat * (longBands + 1) + long;
            const second = first + longBands + 1;
            
            indices.push(first, second, first + 1);
            indices.push(second, second + 1, first + 1);
        }
    }
    
    return createBuffers(positions, normals, texCoords, indices);
}

// Plano do vidro - vertical em Z=0
function createGlassPlane(width, height) {
    const hw = width / 2;
    const hh = height / 2;
    
    // Plano vertical no eixo XY, posicionado em Z=0
    const positions = [
        -hw, -hh, 0,
         hw, -hh, 0,
         hw,  hh, 0,
        -hw,  hh, 0
    ];
    
    // Normal apontando para Z positivo (frente do vidro)
    const normals = [
        0, 0, 1,
        0, 0, 1,
        0, 0, 1,
        0, 0, 1
    ];
    
    const texCoords = [
        0, 0,
        1, 0,
        1, 1,
        0, 1
    ];
    
    const indices = [0, 1, 2, 0, 2, 3];
    
    return createBuffers(positions, normals, texCoords, indices);
}

// Plano do chão - horizontal
function createFloorPlane(width, depth) {
    const hw = width / 2;
    const hd = depth / 2;
    
    const positions = [
        -hw, 0, -hd,
         hw, 0, -hd,
         hw, 0,  hd,
        -hw, 0,  hd
    ];
    
    const normals = [
        0, 1, 0,
        0, 1, 0,
        0, 1, 0,
        0, 1, 0
    ];
    
    const texCoords = [
        0, 0,
        width/4, 0,
        width/4, depth/4,
        0, depth/4
    ];
    
    const indices = [0, 2, 1, 0, 3, 2];
    
    return createBuffers(positions, normals, texCoords, indices);
}

function createBuffers(positions, normals, texCoords, indices) {
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    
    const normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
    
    const texCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texCoords), gl.STATIC_DRAW);
    
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    
    return {
        position: positionBuffer,
        normal: normalBuffer,
        texCoord: texCoordBuffer,
        indices: indexBuffer,
        numIndices: indices.length
    };
}

// ==================== TEXTURAS PROCEDURAIS ====================
function createCheckerTexture(width, height, color1, color2) {
    const data = new Uint8Array(width * height * 4);
    const tileSize = 32;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const isColor1 = ((Math.floor(x / tileSize) + Math.floor(y / tileSize)) % 2) === 0;
            const color = isColor1 ? color1 : color2;
            
            data[i] = color[0];
            data[i + 1] = color[1];
            data[i + 2] = color[2];
            data[i + 3] = 255;
        }
    }
    
    return createTextureFromData(width, height, data);
}

function createStripeTexture(width, height, color1, color2) {
    const data = new Uint8Array(width * height * 4);
    const stripeWidth = 16;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const isColor1 = (Math.floor((x + y) / stripeWidth) % 2) === 0;
            const color = isColor1 ? color1 : color2;
            
            data[i] = color[0];
            data[i + 1] = color[1];
            data[i + 2] = color[2];
            data[i + 3] = 255;
        }
    }
    
    return createTextureFromData(width, height, data);
}

function createMarbleTexture(width, height) {
    const data = new Uint8Array(width * height * 4);
    
    // Função de ruído simples para efeito de mármore
    function noise(x, y) {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        return n - Math.floor(n);
    }
    
    function smoothNoise(x, y) {
        const corners = (noise(x-1, y-1) + noise(x+1, y-1) + noise(x-1, y+1) + noise(x+1, y+1)) / 16;
        const sides = (noise(x-1, y) + noise(x+1, y) + noise(x, y-1) + noise(x, y+1)) / 8;
        const center = noise(x, y) / 4;
        return corners + sides + center;
    }
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            
            const nx = x / width * 8;
            const ny = y / height * 8;
            
            let value = 0;
            let amplitude = 1;
            let frequency = 1;
            
            for (let o = 0; o < 4; o++) {
                value += smoothNoise(nx * frequency, ny * frequency) * amplitude;
                amplitude *= 0.5;
                frequency *= 2;
            }
            
            const marble = Math.abs(Math.sin((nx + value * 2) * Math.PI));
            const base = Math.floor(marble * 180 + 60);
            
            // Cor azulada/roxa para a esfera
            data[i] = base - 30;
            data[i + 1] = base - 10;
            data[i + 2] = base + 40;
            data[i + 3] = 255;
        }
    }
    
    return createTextureFromData(width, height, data);
}

function createTileTexture(width, height) {
    const data = new Uint8Array(width * height * 4);
    const tileSize = 64;
    const groutWidth = 4;
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            
            const tileX = x % tileSize;
            const tileY = y % tileSize;
            
            // Verificar se está na "rejunte"
            const isGrout = tileX < groutWidth || tileY < groutWidth;
            
            if (isGrout) {
                // Cor do rejunte (cinza escuro)
                data[i] = 40;
                data[i + 1] = 40;
                data[i + 2] = 45;
            } else {
                // Cor do piso (cinza com variação)
                const variation = Math.random() * 15;
                data[i] = 70 + variation;
                data[i + 1] = 70 + variation;
                data[i + 2] = 80 + variation;
            }
            data[i + 3] = 255;
        }
    }
    
    return createTextureFromData(width, height, data);
}

function createGlassTexture(width, height) {
    const data = new Uint8Array(width * height * 4);
    
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            
            // Textura sutil para o vidro escuro
            const noise = Math.random() * 8;
            const base = 30 + noise;
            
            // Tonalidade levemente azulada/esverdeada típica de vidro escuro
            data[i] = base;
            data[i + 1] = base + 5;
            data[i + 2] = base + 10;
            data[i + 3] = 255;
        }
    }
    
    return createTextureFromData(width, height, data);
}

function createTextureFromData(width, height, data) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
}

// ==================== FRAMEBUFFERS ====================
function createFramebuffer() {
    const width = canvas.width;
    const height = canvas.height;
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    
    // IMPORTANTE: null aqui pois o WebGL vai desenhar nesta textura via GPU
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

    const depthBuffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, texture, width, height };
}

// ==================== CÂMERA FLYBY ====================
function updateCamera(deltaTime) {
    const speed = camera.speed * (keys.shift ? 3 : 1) * deltaTime;
    
    if (keys.w) {
        vec3.scaleAndAdd(camera.position, camera.position, camera.front, speed);
    }
    if (keys.s) {
        vec3.scaleAndAdd(camera.position, camera.position, camera.front, -speed);
    }
    if (keys.a) {
        vec3.scaleAndAdd(camera.position, camera.position, camera.right, -speed);
    }
    if (keys.d) {
        vec3.scaleAndAdd(camera.position, camera.position, camera.right, speed);
    }
    if (keys.q) {
        camera.position[1] -= speed;
    }
    if (keys.e) {
        camera.position[1] += speed;
    }
    
    // Atualizar view matrix
    const target = vec3.create();
    vec3.add(target, camera.position, camera.front);
    mat4.lookAt(viewMatrix, camera.position, target, camera.up);
}

function updateCameraVectors() {
    const front = vec3.create();
    const yawRad = camera.yaw * Math.PI / 180;
    const pitchRad = camera.pitch * Math.PI / 180;
    
    front[0] = Math.cos(yawRad) * Math.cos(pitchRad);
    front[1] = Math.sin(pitchRad);
    front[2] = Math.sin(yawRad) * Math.cos(pitchRad);
    vec3.normalize(camera.front, front);
    
    vec3.cross(camera.right, camera.front, vec3.fromValues(0, 1, 0));
    vec3.normalize(camera.right, camera.right);
    
    vec3.cross(camera.up, camera.right, camera.front);
    vec3.normalize(camera.up, camera.up);
}

// ==================== CONTROLES ====================
function setupControls() {
    // Teclado
    document.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        if (keys.hasOwnProperty(key)) {
            keys[key] = true;
        }
        if (key === 'shift') keys.shift = true;
    });
    
    document.addEventListener('keyup', (e) => {
        const key = e.key.toLowerCase();
        if (keys.hasOwnProperty(key)) {
            keys[key] = false;
        }
        if (key === 'shift') keys.shift = false;
    });
    
    // Mouse - Pointer Lock para câmera flyby
    canvas.addEventListener('click', () => {
        canvas.requestPointerLock();
    });
    
    document.addEventListener('pointerlockchange', () => {
        camera.isPointerLocked = document.pointerLockElement === canvas;
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!camera.isPointerLocked) return;
        
        camera.yaw += e.movementX * camera.sensitivity;
        camera.pitch -= e.movementY * camera.sensitivity;
        
        // Limitar pitch para evitar gimbal lock
        camera.pitch = Math.max(-89, Math.min(89, camera.pitch));
        
        updateCameraVectors();
    });
}

function setupUIControls() {
    // Único slider: Transparência
    const transparencySlider = document.getElementById('transparency');
    const transparencyValue = document.getElementById('transparencyValue');
    transparencySlider.addEventListener('input', () => {
        glassParams.transparency = parseFloat(transparencySlider.value);
        transparencyValue.textContent = glassParams.transparency.toFixed(2);
    });
}

// ==================== RENDERIZAÇÃO ====================
function render(currentTime) {
    // Calcular delta time
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    
    // FPS counter
    frameCount++;
    if (frameCount >= 30) {
        fps = Math.round(1 / deltaTime);
        document.getElementById('fps').textContent = `FPS: ${fps}`;
        frameCount = 0;
    }
    
    // Atualizar câmera
    updateCamera(deltaTime);
    
    // Tempo para animação
    const time = currentTime / 1000;
    
    // ========================================================================
    // PASSO 1: Renderizar cena para REFLEXÃO (usando matriz de reflexão)
    // ========================================================================
    // A reflexão mostra objetos do MESMO LADO do vidro que a câmera
    gl.bindFramebuffer(gl.FRAMEBUFFER, reflectionFBO.fbo);
    gl.viewport(0, 0, reflectionFBO.width, reflectionFBO.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    
    // Determinar de qual lado do vidro a câmera está
    const cameraOnPositiveSide = camera.position[2] > GLASS_PLANE_Z;
    
    // Matriz de reflexão em relação ao plano Z=0
    const reflectionMatrix = mat4.create();
    reflectionMatrix[0] = 1;  reflectionMatrix[4] = 0;  reflectionMatrix[8] = 0;   reflectionMatrix[12] = 0;
    reflectionMatrix[1] = 0;  reflectionMatrix[5] = 1;  reflectionMatrix[9] = 0;   reflectionMatrix[13] = 0;
    reflectionMatrix[2] = 0;  reflectionMatrix[6] = 0;  reflectionMatrix[10] = -1; reflectionMatrix[14] = 0;
    reflectionMatrix[3] = 0;  reflectionMatrix[7] = 0;  reflectionMatrix[11] = 0;  reflectionMatrix[15] = 1;
    
    // View matrix refletida = viewMatrix * reflectionMatrix
    const reflectedViewMatrix = mat4.create();
    mat4.multiply(reflectedViewMatrix, viewMatrix, reflectionMatrix);
    
    // Posição da câmera refletida (para iluminação correta)
    const reflectedCameraPos = vec3.clone(camera.position);
    reflectedCameraPos[2] = -reflectedCameraPos[2];
    
    // Clipping plane: manter apenas objetos do MESMO lado que a câmera
    // Se câmera em Z > 0: clipar para Z > 0 (normal = 0,0,1)
    // Se câmera em Z < 0: clipar para Z < 0 (normal = 0,0,-1)
    const reflectionClipPlane = cameraOnPositiveSide 
        ? vec4.fromValues(0, 0, 1, 0)   // Manter Z > 0
        : vec4.fromValues(0, 0, -1, 0); // Manter Z < 0
    
    // Renderizar cena com view matrix refletida e clipping
    renderSceneWithClip(time, reflectedViewMatrix, reflectedCameraPos, reflectionClipPlane, true, true);
    
    // ========================================================================
    // PASSO 2: Renderizar cena do OUTRO LADO do vidro (para transparência)
    // ========================================================================
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO.fbo);
    gl.viewport(0, 0, sceneFBO.width, sceneFBO.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    
    // Clipping plane: manter apenas objetos do lado OPOSTO da câmera
    const behindClipPlane = cameraOnPositiveSide
        ? vec4.fromValues(0, 0, -1, 0)  // Manter Z < 0 (câmera em Z > 0)
        : vec4.fromValues(0, 0, 1, 0);  // Manter Z > 0 (câmera em Z < 0)
    
    // Renderizar com câmera normal e clipping
    renderSceneWithClip(time, viewMatrix, camera.position, behindClipPlane, true, false);
    
    // ========================================================================
    // PASSO 3: Renderizar cena final na tela
    // ========================================================================
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    
    // Renderizar toda a cena normalmente (sem clipping)
    const noClipPlane = vec4.fromValues(0, 0, 0, 1); // Plano que aceita tudo
    renderSceneWithClip(time, viewMatrix, camera.position, noClipPlane, false, false);
    
    // Renderizar o vidro com reflexão e transparência
    renderGlass();
    
    requestAnimationFrame(render);
}

function renderSceneWithClip(time, view, cameraPos, clipPlane, useClipping, invertCulling) {
    gl.useProgram(objectProgram);
    
    // Se renderizando reflexão, inverter culling
    if (invertCulling) {
        gl.cullFace(gl.FRONT);
    } else {
        gl.cullFace(gl.BACK);
    }
    
    // Uniforms comuns
    gl.uniformMatrix4fv(objectProgram.uniforms.uViewMatrix, false, view);
    gl.uniformMatrix4fv(objectProgram.uniforms.uProjectionMatrix, false, projectionMatrix);
    gl.uniform3fv(objectProgram.uniforms.uLightPosition, light.position);
    gl.uniform3fv(objectProgram.uniforms.uCameraPosition, cameraPos);
    gl.uniform3f(objectProgram.uniforms.uAmbientColor, 0.15, 0.15, 0.2);
    gl.uniform3f(objectProgram.uniforms.uDiffuseColor, 0.8, 0.8, 0.8);
    gl.uniform3f(objectProgram.uniforms.uSpecularColor, 1.0, 1.0, 1.0);
    gl.uniform1f(objectProgram.uniforms.uShininess, 32.0);
    gl.uniform4fv(objectProgram.uniforms.uClipPlane, clipPlane);
    gl.uniform1f(objectProgram.uniforms.uUseClipping, useClipping ? 1.0 : 0.0);
    
    // ---- Renderizar chão ----
    mat4.identity(modelMatrix);
    mat4.translate(modelMatrix, modelMatrix, [0, -2, 0]);
    drawObject(floorBuffers, floorTexture);
    
    // ---- Renderizar cubo NA FRENTE do vidro (Z > 0) ----
    mat4.identity(modelMatrix);
    mat4.translate(modelMatrix, modelMatrix, [-2, 0, 4]);
    mat4.rotateY(modelMatrix, modelMatrix, time * 0.5);
    drawObject(cubeBuffers, cubeTexture);
    

    
    // ---- Segundo cubo ATRÁS do vidro ----
    mat4.identity(modelMatrix);
    mat4.translate(modelMatrix, modelMatrix, [-1, 1, -6]);
    mat4.rotateX(modelMatrix, modelMatrix, time * 0.3);
    mat4.rotateZ(modelMatrix, modelMatrix, time * 0.2);
    drawObject(cubeBuffers, cubeTexture);
    
    // Restaurar culling
    gl.cullFace(gl.BACK);
}

function drawObject(buffers, texture) {
    // Calcular normal matrix
    const normalMatrix = mat3.create();
    mat3.normalFromMat4(normalMatrix, modelMatrix);
    
    gl.uniformMatrix4fv(objectProgram.uniforms.uModelMatrix, false, modelMatrix);
    gl.uniformMatrix3fv(objectProgram.uniforms.uNormalMatrix, false, normalMatrix);
    
    // Desabilitar mapeamento esférico por padrão
    gl.uniform1f(objectProgram.uniforms.uUseSphereMapping, 0.0);
    gl.uniform3f(objectProgram.uniforms.uObjectCenter, 0.0, 0.0, 0.0);
    
    // Textura
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(objectProgram.uniforms.uTexture, 0);
    
    // Atributos
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.position);
    gl.enableVertexAttribArray(objectProgram.attribs.position);
    gl.vertexAttribPointer(objectProgram.attribs.position, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.normal);
    gl.enableVertexAttribArray(objectProgram.attribs.normal);
    gl.vertexAttribPointer(objectProgram.attribs.normal, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.texCoord);
    gl.enableVertexAttribArray(objectProgram.attribs.texCoord);
    gl.vertexAttribPointer(objectProgram.attribs.texCoord, 2, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices);
    gl.drawElements(gl.TRIANGLES, buffers.numIndices, gl.UNSIGNED_SHORT, 0);
}

function drawSphere(buffers, texture, centerX, centerY, centerZ) {
    // Calcular normal matrix
    const normalMatrix = mat3.create();
    mat3.normalFromMat4(normalMatrix, modelMatrix);
    
    gl.uniformMatrix4fv(objectProgram.uniforms.uModelMatrix, false, modelMatrix);
    gl.uniformMatrix3fv(objectProgram.uniforms.uNormalMatrix, false, normalMatrix);
    
    // Habilitar mapeamento esférico baseado na posição do mundo
    gl.uniform1f(objectProgram.uniforms.uUseSphereMapping, 1.0);
    gl.uniform3f(objectProgram.uniforms.uObjectCenter, centerX, centerY, centerZ);
    
    // Textura
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(objectProgram.uniforms.uTexture, 0);
    
    // Atributos
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.position);
    gl.enableVertexAttribArray(objectProgram.attribs.position);
    gl.vertexAttribPointer(objectProgram.attribs.position, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.normal);
    gl.enableVertexAttribArray(objectProgram.attribs.normal);
    gl.vertexAttribPointer(objectProgram.attribs.normal, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.texCoord);
    gl.enableVertexAttribArray(objectProgram.attribs.texCoord);
    gl.vertexAttribPointer(objectProgram.attribs.texCoord, 2, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices);
    gl.drawElements(gl.TRIANGLES, buffers.numIndices, gl.UNSIGNED_SHORT, 0);
}

function renderGlass() {
    gl.useProgram(glassProgram);
    
    // Habilitar blending para transparência
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    
    // Desabilitar escrita no depth buffer para ver objetos através do vidro
    gl.depthMask(false);
    
    // Model matrix para o vidro (plano vertical em Z=0)
    mat4.identity(modelMatrix);
    mat4.translate(modelMatrix, modelMatrix, [0, 1, GLASS_PLANE_Z]);
    
    const normalMatrix = mat3.create();
    mat3.normalFromMat4(normalMatrix, modelMatrix);
    
    // Uniforms
    gl.uniformMatrix4fv(glassProgram.uniforms.uModelMatrix, false, modelMatrix);
    gl.uniformMatrix4fv(glassProgram.uniforms.uViewMatrix, false, viewMatrix);
    gl.uniformMatrix4fv(glassProgram.uniforms.uProjectionMatrix, false, projectionMatrix);
    gl.uniformMatrix3fv(glassProgram.uniforms.uNormalMatrix, false, normalMatrix);
    gl.uniform3fv(glassProgram.uniforms.uCameraPosition, camera.position);
    gl.uniform3fv(glassProgram.uniforms.uLightPosition, light.position);
    
    // Parâmetro de transparência (único uniform controlado pelo slider)
    gl.uniform1f(glassProgram.uniforms.uTransparency, glassParams.transparency);
    
    // Texturas dos framebuffers
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, reflectionFBO.texture);
    gl.uniform1i(glassProgram.uniforms.uReflectionTexture, 0);
    
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, sceneFBO.texture);
    gl.uniform1i(glassProgram.uniforms.uSceneTexture, 1);
    
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, glassTexture);
    gl.uniform1i(glassProgram.uniforms.uGlassTexture, 2);
    
    // Atributos do vidro
    gl.bindBuffer(gl.ARRAY_BUFFER, glassPlaneBuffers.position);
    gl.enableVertexAttribArray(glassProgram.attribs.position);
    gl.vertexAttribPointer(glassProgram.attribs.position, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, glassPlaneBuffers.normal);
    gl.enableVertexAttribArray(glassProgram.attribs.normal);
    gl.vertexAttribPointer(glassProgram.attribs.normal, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, glassPlaneBuffers.texCoord);
    gl.enableVertexAttribArray(glassProgram.attribs.texCoord);
    gl.vertexAttribPointer(glassProgram.attribs.texCoord, 2, gl.FLOAT, false, 0, 0);
    
    // Renderizar ambos os lados do vidro
    gl.disable(gl.CULL_FACE);
    
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glassPlaneBuffers.indices);
    gl.drawElements(gl.TRIANGLES, glassPlaneBuffers.numIndices, gl.UNSIGNED_SHORT, 0);
    
    // Restaurar estado
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
}

// Inicializar quando a página carregar
window.addEventListener('load', init);