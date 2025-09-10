// Application constants
export const API_ENDPOINTS = {
    BASE: 'http://127.0.0.1:7860',
    TEXT2IMG: '/sdapi/v1/txt2img',
    IMG2IMG: '/sdapi/v1/img2img',
    OPTIONS: '/sdapi/v1/options',
    MODELS: '/sdapi/v1/sd-models',
    PROGRESS: '/sdapi/v1/progress',
    FACESWAP: '/faceswap'
};

export const SAMPLING_METHODS = [
    'DPM++ 2M',
    'DPM++ 2M Karras',
    'DPM++ 2M SDE',
    'DPM++ 2M SDE Karras',
    'DPM++ SDE',
    'DPM++ SDE Karras',
    'DPM2',
    'DPM2 Karras',
    'Euler',
    'Euler a',
    'Heun',
    'LMS',
    'LMS Karras',
    'UniPC'
];

export const UPSCALERS = [
    'Latent',
    'Latent (antialiased)',
    'Latent (bicubic)',
    'Latent (bicubic antialiased)',
    'Latent (nearest)',
    'Latent (nearest-exact)',
    'None',
    'RealESRGAN_x4plus',
    'RealESRGAN_x4plus_6B',
    'RealESRGAN_x2plus',
    '4x_foolhardy_Remacri',
    '4x_RealESRGAN_x4plus_6B',
    '4x_RealESRGAN_x4plus',
    '4x_foolhardy_Remacri',
    'LDSR',
    'ScuNET GAN',
    'ScuNET PSNR',
    'SwinIR 4x'
];

export const DEFAULT_SETTINGS = {
    SAMPLING_STEPS: 20,
    WIDTH: 512,
    HEIGHT: 512,
    CFG_SCALE: 7,
    SEED: -1,
    BATCH_COUNT: 1,
    BATCH_SIZE: 1,
    DENOISING_STRENGTH: 0.75,
    HR_SCALE: 2,
    REFINER_SWITCH_AT: 0.8
};

export const FILE_TYPES = {
    IMAGE: ['image/jpeg', 'image/png', 'image/webp'],
    VIDEO: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv']
};

export const MAX_FILE_SIZE = {
    IMAGE: 10 * 1024 * 1024, // 10MB
    VIDEO: 100 * 1024 * 1024 // 100MB
};
