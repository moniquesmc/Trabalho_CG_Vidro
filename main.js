/**
 * Trabalho de Computação Gráfica: Reflexo e Transparência em Vidro
 * Aluna: Monique Silva Machado
 *
 */

/**
 * gl-matrix - Operações de matriz e vetor
 */

// VEC3
const vec3 = {
    create: function() {
        return new Float32Array(3);
    },
    
    fromValues: function(x, y, z) {
        const out = new Float32Array(3);
        out[0] = x;
        out[1] = y;
        out[2] = z;
        return out;
    },
    
    copy: function(out, a) {
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        return out;
    },
    
    add: function(out, a, b) {
        out[0] = a[0] + b[0];
        out[1] = a[1] + b[1];
        out[2] = a[2] + b[2];
        return out;
    },
    
    subtract: function(out, a, b) {
        out[0] = a[0] - b[0];
        out[1] = a[1] - b[1];
        out[2] = a[2] - b[2];
        return out;
    },
    
    scale: function(out, a, b) {
        out[0] = a[0] * b;
        out[1] = a[1] * b;
        out[2] = a[2] * b;
        return out;
    },
    
    scaleAndAdd: function(out, a, b, scale) {
        out[0] = a[0] + b[0] * scale;
        out[1] = a[1] + b[1] * scale;
        out[2] = a[2] + b[2] * scale;
        return out;
    },
    
    normalize: function(out, a) {
        const x = a[0], y = a[1], z = a[2];
        let len = x * x + y * y + z * z;
        if (len > 0) {
            len = 1 / Math.sqrt(len);
        }
        out[0] = a[0] * len;
        out[1] = a[1] * len;
        out[2] = a[2] * len;
        return out;
    },
    
    cross: function(out, a, b) {
        const ax = a[0], ay = a[1], az = a[2];
        const bx = b[0], by = b[1], bz = b[2];
        out[0] = ay * bz - az * by;
        out[1] = az * bx - ax * bz;
        out[2] = ax * by - ay * bx;
        return out;
    },
    
    dot: function(a, b) {
        return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    },
    
    length: function(a) {
        return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
    },
    
    negate: function(out, a) {
        out[0] = -a[0];
        out[1] = -a[1];
        out[2] = -a[2];
        return out;
    },
    
    clone: function(a) {
        const out = new Float32Array(3);
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        return out;
    }
};

// ==================== VEC4 ====================
const vec4 = {
    create: function() {
        return new Float32Array(4);
    },
    
    fromValues: function(x, y, z, w) {
        const out = new Float32Array(4);
        out[0] = x;
        out[1] = y;
        out[2] = z;
        out[3] = w;
        return out;
    },
    
    copy: function(out, a) {
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        out[3] = a[3];
        return out;
    },
    
    transformMat4: function(out, a, m) {
        const x = a[0], y = a[1], z = a[2], w = a[3];
        out[0] = m[0] * x + m[4] * y + m[8] * z + m[12] * w;
        out[1] = m[1] * x + m[5] * y + m[9] * z + m[13] * w;
        out[2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
        out[3] = m[3] * x + m[7] * y + m[11] * z + m[15] * w;
        return out;
    }
};

// ==================== MAT3 ====================
const mat3 = {
    create: function() {
        const out = new Float32Array(9);
        out[0] = 1;
        out[4] = 1;
        out[8] = 1;
        return out;
    },
    
    normalFromMat4: function(out, a) {
        const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
        const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
        const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
        const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
        
        const b00 = a00 * a11 - a01 * a10;
        const b01 = a00 * a12 - a02 * a10;
        const b02 = a00 * a13 - a03 * a10;
        const b03 = a01 * a12 - a02 * a11;
        const b04 = a01 * a13 - a03 * a11;
        const b05 = a02 * a13 - a03 * a12;
        const b06 = a20 * a31 - a21 * a30;
        const b07 = a20 * a32 - a22 * a30;
        const b08 = a20 * a33 - a23 * a30;
        const b09 = a21 * a32 - a22 * a31;
        const b10 = a21 * a33 - a23 * a31;
        const b11 = a22 * a33 - a23 * a32;
        
        let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
        
        if (!det) {
            return null;
        }
        det = 1.0 / det;
        
        out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
        out[1] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
        out[2] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
        out[3] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
        out[4] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
        out[5] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
        out[6] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
        out[7] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
        out[8] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
        
        return out;
    }
};

// ==================== MAT4 ====================
const mat4 = {
    create: function() {
        const out = new Float32Array(16);
        out[0] = 1;
        out[5] = 1;
        out[10] = 1;
        out[15] = 1;
        return out;
    },
    
    identity: function(out) {
        out[0] = 1;
        out[1] = 0;
        out[2] = 0;
        out[3] = 0;
        out[4] = 0;
        out[5] = 1;
        out[6] = 0;
        out[7] = 0;
        out[8] = 0;
        out[9] = 0;
        out[10] = 1;
        out[11] = 0;
        out[12] = 0;
        out[13] = 0;
        out[14] = 0;
        out[15] = 1;
        return out;
    },
    
    copy: function(out, a) {
        for (let i = 0; i < 16; i++) {
            out[i] = a[i];
        }
        return out;
    },
    
    multiply: function(out, a, b) {
        const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
        const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
        const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
        const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
        
        let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
        out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
        
        b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
        out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
        
        b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
        out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
        
        b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
        out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
        out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
        out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
        out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
        
        return out;
    },
    
    translate: function(out, a, v) {
        const x = v[0], y = v[1], z = v[2];
        
        if (a === out) {
            out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
            out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
            out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
            out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
        } else {
            const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
            const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
            const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
            
            out[0] = a00;
            out[1] = a01;
            out[2] = a02;
            out[3] = a03;
            out[4] = a10;
            out[5] = a11;
            out[6] = a12;
            out[7] = a13;
            out[8] = a20;
            out[9] = a21;
            out[10] = a22;
            out[11] = a23;
            out[12] = a00 * x + a10 * y + a20 * z + a[12];
            out[13] = a01 * x + a11 * y + a21 * z + a[13];
            out[14] = a02 * x + a12 * y + a22 * z + a[14];
            out[15] = a03 * x + a13 * y + a23 * z + a[15];
        }
        
        return out;
    },
    
    scale: function(out, a, v) {
        const x = v[0], y = v[1], z = v[2];
        
        out[0] = a[0] * x;
        out[1] = a[1] * x;
        out[2] = a[2] * x;
        out[3] = a[3] * x;
        out[4] = a[4] * y;
        out[5] = a[5] * y;
        out[6] = a[6] * y;
        out[7] = a[7] * y;
        out[8] = a[8] * z;
        out[9] = a[9] * z;
        out[10] = a[10] * z;
        out[11] = a[11] * z;
        out[12] = a[12];
        out[13] = a[13];
        out[14] = a[14];
        out[15] = a[15];
        
        return out;
    },
    
    rotateX: function(out, a, rad) {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const a10 = a[4];
        const a11 = a[5];
        const a12 = a[6];
        const a13 = a[7];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        
        if (a !== out) {
            out[0] = a[0];
            out[1] = a[1];
            out[2] = a[2];
            out[3] = a[3];
            out[12] = a[12];
            out[13] = a[13];
            out[14] = a[14];
            out[15] = a[15];
        }
        
        out[4] = a10 * c + a20 * s;
        out[5] = a11 * c + a21 * s;
        out[6] = a12 * c + a22 * s;
        out[7] = a13 * c + a23 * s;
        out[8] = a20 * c - a10 * s;
        out[9] = a21 * c - a11 * s;
        out[10] = a22 * c - a12 * s;
        out[11] = a23 * c - a13 * s;
        
        return out;
    },
    
    rotateY: function(out, a, rad) {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a03 = a[3];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        
        if (a !== out) {
            out[4] = a[4];
            out[5] = a[5];
            out[6] = a[6];
            out[7] = a[7];
            out[12] = a[12];
            out[13] = a[13];
            out[14] = a[14];
            out[15] = a[15];
        }
        
        out[0] = a00 * c - a20 * s;
        out[1] = a01 * c - a21 * s;
        out[2] = a02 * c - a22 * s;
        out[3] = a03 * c - a23 * s;
        out[8] = a00 * s + a20 * c;
        out[9] = a01 * s + a21 * c;
        out[10] = a02 * s + a22 * c;
        out[11] = a03 * s + a23 * c;
        
        return out;
    },
    
    rotateZ: function(out, a, rad) {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a03 = a[3];
        const a10 = a[4];
        const a11 = a[5];
        const a12 = a[6];
        const a13 = a[7];
        
        if (a !== out) {
            out[8] = a[8];
            out[9] = a[9];
            out[10] = a[10];
            out[11] = a[11];
            out[12] = a[12];
            out[13] = a[13];
            out[14] = a[14];
            out[15] = a[15];
        }
        
        out[0] = a00 * c + a10 * s;
        out[1] = a01 * c + a11 * s;
        out[2] = a02 * c + a12 * s;
        out[3] = a03 * c + a13 * s;
        out[4] = a10 * c - a00 * s;
        out[5] = a11 * c - a01 * s;
        out[6] = a12 * c - a02 * s;
        out[7] = a13 * c - a03 * s;
        
        return out;
    },
    
    perspective: function(out, fovy, aspect, near, far) {
        const f = 1.0 / Math.tan(fovy / 2);
        out[0] = f / aspect;
        out[1] = 0;
        out[2] = 0;
        out[3] = 0;
        out[4] = 0;
        out[5] = f;
        out[6] = 0;
        out[7] = 0;
        out[8] = 0;
        out[9] = 0;
        out[11] = -1;
        out[12] = 0;
        out[13] = 0;
        out[15] = 0;
        
        if (far != null && far !== Infinity) {
            const nf = 1 / (near - far);
            out[10] = (far + near) * nf;
            out[14] = 2 * far * near * nf;
        } else {
            out[10] = -1;
            out[14] = -2 * near;
        }
        
        return out;
    },
    
    lookAt: function(out, eye, center, up) {
        let x0, x1, x2, y0, y1, y2, z0, z1, z2, len;
        const eyex = eye[0];
        const eyey = eye[1];
        const eyez = eye[2];
        const upx = up[0];
        const upy = up[1];
        const upz = up[2];
        const centerx = center[0];
        const centery = center[1];
        const centerz = center[2];
        
        if (
            Math.abs(eyex - centerx) < 0.000001 &&
            Math.abs(eyey - centery) < 0.000001 &&
            Math.abs(eyez - centerz) < 0.000001
        ) {
            return mat4.identity(out);
        }
        
        z0 = eyex - centerx;
        z1 = eyey - centery;
        z2 = eyez - centerz;
        len = 1 / Math.sqrt(z0 * z0 + z1 * z1 + z2 * z2);
        z0 *= len;
        z1 *= len;
        z2 *= len;
        
        x0 = upy * z2 - upz * z1;
        x1 = upz * z0 - upx * z2;
        x2 = upx * z1 - upy * z0;
        len = Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2);
        if (!len) {
            x0 = 0;
            x1 = 0;
            x2 = 0;
        } else {
            len = 1 / len;
            x0 *= len;
            x1 *= len;
            x2 *= len;
        }
        
        y0 = z1 * x2 - z2 * x1;
        y1 = z2 * x0 - z0 * x2;
        y2 = z0 * x1 - z1 * x0;
        len = Math.sqrt(y0 * y0 + y1 * y1 + y2 * y2);
        if (!len) {
            y0 = 0;
            y1 = 0;
            y2 = 0;
        } else {
            len = 1 / len;
            y0 *= len;
            y1 *= len;
            y2 *= len;
        }
        
        out[0] = x0;
        out[1] = y0;
        out[2] = z0;
        out[3] = 0;
        out[4] = x1;
        out[5] = y1;
        out[6] = z1;
        out[7] = 0;
        out[8] = x2;
        out[9] = y2;
        out[10] = z2;
        out[11] = 0;
        out[12] = -(x0 * eyex + x1 * eyey + x2 * eyez);
        out[13] = -(y0 * eyex + y1 * eyey + y2 * eyez);
        out[14] = -(z0 * eyex + z1 * eyey + z2 * eyez);
        out[15] = 1;
        
        return out;
    },
    
    invert: function(out, a) {
        const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
        const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
        const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
        const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
        
        const b00 = a00 * a11 - a01 * a10;
        const b01 = a00 * a12 - a02 * a10;
        const b02 = a00 * a13 - a03 * a10;
        const b03 = a01 * a12 - a02 * a11;
        const b04 = a01 * a13 - a03 * a11;
        const b05 = a02 * a13 - a03 * a12;
        const b06 = a20 * a31 - a21 * a30;
        const b07 = a20 * a32 - a22 * a30;
        const b08 = a20 * a33 - a23 * a30;
        const b09 = a21 * a32 - a22 * a31;
        const b10 = a21 * a33 - a23 * a31;
        const b11 = a22 * a33 - a23 * a32;
        
        let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
        
        if (!det) {
            return null;
        }
        det = 1.0 / det;
        
        out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
        out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
        out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
        out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
        out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
        out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
        out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
        out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
        out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
        out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
        out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
        out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
        out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
        out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
        out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
        out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
        
        return out;
    }
};


// ---------------- MINHAS VARIÁVEIS GLOBAIS ----------------
let gl;
let canvas;

// Programas que ligam os shaders
let objectProgram;
let glassProgram;

// Guardar os dados das formas (vértices, etc)
let cubeBuffers;
let sphereBuffers;
let glassPlaneBuffers;
let floorBuffers;

// Minhas texturas
let cubeTexture;
let floorTexture;
let glassTexture;

// Guardam o desenho do reflexo e o que está atrás do vidro
let reflectionFBO;
let sceneFBO;

// Matrizes pra controlar a visão 3D
let projectionMatrix = mat4.create();
let viewMatrix = mat4.create();
let modelMatrix = mat4.create();

// Configurações da minha câmera flyby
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

// Controle das teclas pra andar
const keys = {
    w: false, a: false, s: false, d: false,
    q: false, e: false, r: false, f: false, shift: false // Adicionado r e f
};

let alturaCubo = 0; // Nova variável para controlar a altura
let profundidadeCubo = 0; // Nova variável para o eixo Z    

// O que eu vou mexer no slider da página
const glassParams = {
    transparency: 0.5
};

// Luz da cena
const light = {
    position: vec3.fromValues(5, 10, 5)
};

// Calcular FPS
let lastTime = 0;
let frameCount = 0;
let fps = 0;

// Onde o vidro vai ficar "parado" no meio da cena
const GLASS_PLANE_Z = 0;

// ==================== COMEÇANDO TUDO ====================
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
    
    // Preparar os shaders (objetos normais e o vidro especial)
    objectProgram = createShaderProgram('object-vertex-shader', 'object-fragment-shader');
    glassProgram = createShaderProgram('glass-vertex-shader', 'glass-fragment-shader');
    
    if (!objectProgram || !glassProgram) {
        console.error('Falha ao criar shaders');
        return;
    }
    
    // Criar os modelos 3D que eu vou usar
    cubeBuffers = createCube();
    sphereBuffers = createSphere(32, 32);
    glassPlaneBuffers = createGlassPlane(6, 6);
    floorBuffers = createFloorPlane(30, 30);

    // Carregar minhas imagens .jpg
    cubeTexture = loadTexture('imagem 2.jpg'); 
    glassTexture = loadTexture('texturavidro.jpg');
    sphereTexture = createMarbleTexture(256, 256);
    const rosaBebe = [255, 182, 193];
    const branco = [255, 255, 255];
    floorTexture = createCheckerTexture(512, 512, rosaBebe, branco);
    
    // Preparar os buffers de reflexo
    createFramebuffers();
    
    // Ligar os controles de teclado e mouse
    setupControls();
    setupUIControls();
    
    // Configurações básicas do WebGL pra começar
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0.02, 0.02, 0.05, 1.0);
    
    // Rodar o loop de desenho
    requestAnimationFrame(render);
}

function createFramebuffers() {
    // Limpar os buffers antigos se a janela mudar de tamanho
    if (reflectionFBO) {
        gl.deleteFramebuffer(reflectionFBO.fbo);
        gl.deleteTexture(reflectionFBO.texture);
    }
    if (sceneFBO) {
        gl.deleteFramebuffer(sceneFBO.fbo);
        gl.deleteTexture(sceneFBO.texture);
    }

    // Criar os novos espaços pra desenhar o reflexo e a cena de fundo
    reflectionFBO = createFramebuffer();
    sceneFBO = createFramebuffer();
}

function resizeCanvas() {
    //Deixar o canvas do tamanho da janela
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    
    // Ajustar a perspectiva da câmera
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

// ==================== FUNÇÕES DOS SHADERS ====================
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
    
    // Guardar onde as variáveis estão dentro do shader pra eu usar depois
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
//Função pra subir minhas imagens .jpg
function loadTexture(url) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);

    // Pixel cinza de "segurança" enquanto a imagem carrega
    const tempPixel = new Uint8Array([100, 100, 100, 255]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, tempPixel);

    const image = new Image();
    image.onload = function() {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

        // Se a imagem for quadrada potência de 2 (tipo 512x512) gera mipmap, se não, usa linear
        if (isPowerOf2(image.width) && isPowerOf2(image.height)) {
            gl.generateMipmap(gl.TEXTURE_2D);
        } else {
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

// ==================== Aqui eu crio os modelos (cubo, esfera, planos) ====================
function createCube() {
    const positions = [
        // Frente, trás, cima, baixo, direita, esquerda
        -1, -1,  1,   1, -1,  1,   1,  1,  1,  -1,  1,  1,
        
         1, -1, -1,  -1, -1, -1,  -1,  1, -1,   1,  1, -1,
    
        -1,  1,  1,   1,  1,  1,   1,  1, -1,  -1,  1, -1,
        
        -1, -1, -1,   1, -1, -1,   1, -1,  1,  -1, -1,  1,
        
         1, -1,  1,   1, -1, -1,   1,  1, -1,   1,  1,  1,

        -1, -1, -1,  -1, -1,  1,  -1,  1,  1,  -1,  1, -1
    ];
    
    const normals = [
        // Vetores pra iluminação em cada face        
        0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
        
        0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
        
        0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
        
        0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0,
        
        1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
        
        -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0
    ];
    
    const texCoords = [
        // Mapear a textura no cubo
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1
    ];
    
    const indices = [
        // Ligar os pontos pra formar triângulos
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
    
    // Loop matemático pra criar a bola 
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


function createGlassPlane(width, height) {
    const hw = width / 2;
    const hh = height / 2;
    
    
    const positions = [
        -hw, -hh, 0,
         hw, -hh, 0,
         hw,  hh, 0,
        -hw,  hh, 0
    ];
    
    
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

// Função padrão pra subir os dados pros buffers do WebGL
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


function createCheckerTexture(width, height, color1, color2) {
    const data = new Uint8Array(width * height * 4);
    const tileSize = 500;
    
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
            
            
            const isGrout = tileX < groutWidth || tileY < groutWidth;
            
            if (isGrout) {
                
                data[i] = 40;
                data[i + 1] = 40;
                data[i + 2] = 45;
            } else {
                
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
            
            
            const noise = Math.random() * 8;
            const base = 30 + noise;
            
            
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


function createFramebuffer() {
    const width = canvas.width;
    const height = canvas.height;
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    
    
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

//==================== MOVIMENTAÇÃO DA CÂMERA ====================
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
    if (keys.r) {
        alturaCubo += speed; // Sobe o cubo
    }
    if (keys.f) {
        alturaCubo -= speed; // Desce o cubo
    }
    if (keys.q) {
        camera.position[1] -= speed;
    }
    if (keys.e) {
        camera.position[1] += speed;
    }
    
    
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


function setupControls() {
    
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
        
        
        camera.pitch = Math.max(-89, Math.min(89, camera.pitch));
        
        updateCameraVectors();
    });
}

function setupUIControls() {
    // Transparência
    const transparencySlider = document.getElementById('transparency');
    const transparencyValue = document.getElementById('transparencyValue');
    transparencySlider.addEventListener('input', () => {
        glassParams.transparency = parseFloat(transparencySlider.value);
        transparencyValue.textContent = glassParams.transparency.toFixed(2);
    });

    // Listener para a altura dos cubos
    const heightSlider = document.getElementById('cubeHeight');
    const heightValue = document.getElementById('cubeHeightValue');
    heightSlider.addEventListener('input', () => {
        alturaCubo = parseFloat(heightSlider.value);
        heightValue.textContent = alturaCubo.toFixed(1);
    });
    
    // Conectando a barrinha de profundidade
    const depthSlider = document.getElementById('cubeDepth');
    const depthValue = document.getElementById('cubeDepthValue');
    depthSlider.addEventListener('input', () => {
        profundidadeCubo = parseFloat(depthSlider.value);
        depthValue.textContent = profundidadeCubo.toFixed(1);
    });
}

// ==================== RENDERIZAÇÃO ====================
function render(currentTime) {
    
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    
    // Contador de FPS
    frameCount++;
    if (frameCount >= 30) {
        fps = Math.round(1 / deltaTime);
        document.getElementById('fps').textContent = `FPS: ${fps}`;
        frameCount = 0;
    }
    
    
    updateCamera(deltaTime);
    
    // Tempo de animação    
    const time = currentTime / 1000;
    
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, reflectionFBO.fbo);
    gl.viewport(0, 0, reflectionFBO.width, reflectionFBO.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    
    
    const cameraOnPositiveSide = camera.position[2] > GLASS_PLANE_Z;
    
    
    const reflectionMatrix = mat4.create();
    reflectionMatrix[0] = 1;  reflectionMatrix[4] = 0;  reflectionMatrix[8] = 0;   reflectionMatrix[12] = 0;
    reflectionMatrix[1] = 0;  reflectionMatrix[5] = 1;  reflectionMatrix[9] = 0;   reflectionMatrix[13] = 0;
    reflectionMatrix[2] = 0;  reflectionMatrix[6] = 0;  reflectionMatrix[10] = -1; reflectionMatrix[14] = 0;
    reflectionMatrix[3] = 0;  reflectionMatrix[7] = 0;  reflectionMatrix[11] = 0;  reflectionMatrix[15] = 1;

    
    const reflectedViewMatrix = mat4.create();
    mat4.multiply(reflectedViewMatrix, viewMatrix, reflectionMatrix);
    
    
    const reflectedCameraPos = vec3.clone(camera.position);
    reflectedCameraPos[2] = -reflectedCameraPos[2];
    
    
    // Se câmera em Z > 0: clipar para Z > 0 (normal = 0,0,1)
    // Se câmera em Z < 0: clipar para Z < 0 (normal = 0,0,-1)
    const reflectionClipPlane = cameraOnPositiveSide 
        ? vec4.fromValues(0, 0, 1, 0)   
        : vec4.fromValues(0, 0, -1, 0); 
    
    
    renderSceneWithClip(time, reflectedViewMatrix, reflectedCameraPos, reflectionClipPlane, true, true);
    

    
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO.fbo);
    gl.viewport(0, 0, sceneFBO.width, sceneFBO.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    
    
    const behindClipPlane = cameraOnPositiveSide
        ? vec4.fromValues(0, 0, -1, 0)  // Manter Z < 0 (câmera em Z > 0)
        : vec4.fromValues(0, 0, 1, 0);  // Manter Z > 0 (câmera em Z < 0)
    
    
    renderSceneWithClip(time, viewMatrix, camera.position, behindClipPlane, true, false);
    
    
    
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    
    
    const noClipPlane = vec4.fromValues(0, 0, 0, 1); 
    renderSceneWithClip(time, viewMatrix, camera.position, noClipPlane, false, false);
    
    
    renderGlass();
    
    requestAnimationFrame(render);
}

function renderSceneWithClip(time, view, cameraPos, clipPlane, useClipping, invertCulling) {
    gl.useProgram(objectProgram);
    
    
    if (invertCulling) {
        gl.cullFace(gl.FRONT);
    } else {
        gl.cullFace(gl.BACK);
    }
    
    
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
    
    
    mat4.identity(modelMatrix);
    mat4.translate(modelMatrix, modelMatrix, [0, -2, 0]);
    drawObject(floorBuffers, floorTexture);
    
    
    // Criamos a oscilação (vai de -3 a +3 unidades)
    const oscilacao = Math.sin(time) * 3; 

    // Cubo 1
    mat4.identity(modelMatrix);
    // Alterado: Somamos a profundidade ao valor original (4)
    mat4.translate(modelMatrix, modelMatrix, [-2, alturaCubo, 4 + profundidadeCubo]); 
    mat4.rotateY(modelMatrix, modelMatrix, time * 0.5);
    drawObject(cubeBuffers, cubeTexture);

    // Cubo 2
    mat4.identity(modelMatrix);
    // Alterado: Somamos a profundidade ao valor original (-6)
    mat4.translate(modelMatrix, modelMatrix, [-1, 1 + alturaCubo, -6 + profundidadeCubo]);
    mat4.rotateX(modelMatrix, modelMatrix, time * 0.3);
    mat4.rotateZ(modelMatrix, modelMatrix, time * 0.2);
    drawObject(cubeBuffers, cubeTexture);
    
    gl.cullFace(gl.BACK);
}

function drawObject(buffers, texture) {
    
    const normalMatrix = mat3.create();
    mat3.normalFromMat4(normalMatrix, modelMatrix);
    
    gl.uniformMatrix4fv(objectProgram.uniforms.uModelMatrix, false, modelMatrix);
    gl.uniformMatrix3fv(objectProgram.uniforms.uNormalMatrix, false, normalMatrix);
    
    
    gl.uniform1f(objectProgram.uniforms.uUseSphereMapping, 0.0);
    gl.uniform3f(objectProgram.uniforms.uObjectCenter, 0.0, 0.0, 0.0);
    
    
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(objectProgram.uniforms.uTexture, 0);
    
    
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
    
    const normalMatrix = mat3.create();
    mat3.normalFromMat4(normalMatrix, modelMatrix);
    
    gl.uniformMatrix4fv(objectProgram.uniforms.uModelMatrix, false, modelMatrix);
    gl.uniformMatrix3fv(objectProgram.uniforms.uNormalMatrix, false, normalMatrix);
    
    
    gl.uniform1f(objectProgram.uniforms.uUseSphereMapping, 1.0);
    gl.uniform3f(objectProgram.uniforms.uObjectCenter, centerX, centerY, centerZ);
    
    
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(objectProgram.uniforms.uTexture, 0);
    
    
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
    
    
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    
    
    gl.depthMask(false);
    
    
    mat4.identity(modelMatrix);
    mat4.translate(modelMatrix, modelMatrix, [0, 1, GLASS_PLANE_Z]);
    
    const normalMatrix = mat3.create();
    mat3.normalFromMat4(normalMatrix, modelMatrix);
    
    
    gl.uniformMatrix4fv(glassProgram.uniforms.uModelMatrix, false, modelMatrix);
    gl.uniformMatrix4fv(glassProgram.uniforms.uViewMatrix, false, viewMatrix);
    gl.uniformMatrix4fv(glassProgram.uniforms.uProjectionMatrix, false, projectionMatrix);
    gl.uniformMatrix3fv(glassProgram.uniforms.uNormalMatrix, false, normalMatrix);
    gl.uniform3fv(glassProgram.uniforms.uCameraPosition, camera.position);
    gl.uniform3fv(glassProgram.uniforms.uLightPosition, light.position);
    

    gl.uniform1f(glassProgram.uniforms.uTransparency, glassParams.transparency);
    
    
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, reflectionFBO.texture);
    gl.uniform1i(glassProgram.uniforms.uReflectionTexture, 0);
    
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, sceneFBO.texture);
    gl.uniform1i(glassProgram.uniforms.uSceneTexture, 1);
    
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, glassTexture);
    gl.uniform1i(glassProgram.uniforms.uGlassTexture, 2);
    
    
    gl.bindBuffer(gl.ARRAY_BUFFER, glassPlaneBuffers.position);
    gl.enableVertexAttribArray(glassProgram.attribs.position);
    gl.vertexAttribPointer(glassProgram.attribs.position, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, glassPlaneBuffers.normal);
    gl.enableVertexAttribArray(glassProgram.attribs.normal);
    gl.vertexAttribPointer(glassProgram.attribs.normal, 3, gl.FLOAT, false, 0, 0);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, glassPlaneBuffers.texCoord);
    gl.enableVertexAttribArray(glassProgram.attribs.texCoord);
    gl.vertexAttribPointer(glassProgram.attribs.texCoord, 2, gl.FLOAT, false, 0, 0);
    
    
    gl.disable(gl.CULL_FACE);
    
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, glassPlaneBuffers.indices);
    gl.drawElements(gl.TRIANGLES, glassPlaneBuffers.numIndices, gl.UNSIGNED_SHORT, 0);
    
    
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
}

// Inicializar quando a página carregar
window.addEventListener('load', init);