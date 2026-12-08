/*
  Copyright Dirk Lemstra https://github.com/dlemstra/magick-wasm.
  Licensed under the Apache License, Version 2.0.
*/

import { ImageMagick } from '@src/image-magick';
import { MagickColors } from '@src/magick-colors';
import { MagickFormat } from '@src/enums/magick-format';
import { MagickReadSettings } from '@src/settings/magick-read-settings';
import { IMagickImage } from '@src/magick-image';
import { TestFiles } from '@test/test-files';
import { bogusAsyncMethod } from '@test/bogus-async';

describe('ImageMagick#read', () => {
    it('should read built-in image async', async () => {
        await ImageMagick.read('logo:', async (image) => {
            expect(image.width).toBe(640);
            expect(image.height).toBe(480);
            await bogusAsyncMethod();
        });
    });

    it('should read built-in image', () => {
        ImageMagick.read('wizard:', (image) => {
            expect(image.width).toBe(480);
            expect(image.height).toBe(640);
        });
    });

    it('should read image from array async', async () => {
        await ImageMagick.read(TestFiles.Images.imageMagickJpg.data, async (image) => {
            expect(image.width).toBe(123);
            expect(image.height).toBe(118);
            await bogusAsyncMethod();
        });
    });

    it('should read image from array', () => {
        ImageMagick.read(TestFiles.Images.imageMagickJpg.data, (image) => {
            expect(image.width).toBe(123);
            expect(image.height).toBe(118);
        });
    });

    it('should read image from array with specified format async', async () => {
        await expect(async () => {
            await ImageMagick.read(TestFiles.Images.imageMagickJpg.data, MagickFormat.Png, async () => {
                await bogusAsyncMethod();
            });
        })
        .rejects
        .toThrow('ReadPNGImage');
    });

    it('should read image from array with specified format', () => {
        expect(() => {
            ImageMagick.read(TestFiles.Images.imageMagickJpg.data, MagickFormat.Png, (image) => {
                console.log(image);
            });
        })
        .toThrow('ReadPNGImage');
    });

    it('should read image from filename with specified format async', async () => {
        const emptyFile = '/empty';
        await TestFiles.useTemporaryFile(emptyFile, new Uint8Array(), async () => {
            await expect(async () => {
                await ImageMagick.read(emptyFile, MagickFormat.Png, async () => {
                    await bogusAsyncMethod();
                });
            })
            .rejects
            .toThrow('ReadPNGImage');
        });
    });

    it('should read image from filename with specified format', () => {
        const emptyFile = '/empty';
        TestFiles.useTemporaryFile(emptyFile, new Uint8Array(), () => {
            expect(() => {
                ImageMagick.read(emptyFile, MagickFormat.Png, (image) => {
                    console.log(image);
                });
            })
            .toThrow('ReadPNGImage');
        });
    });

    it('should read correct image when width and height are specified', () => {
        const settings = new MagickReadSettings({
            width: 2,
            height: 3
        });

        ImageMagick.read('xc:red', settings, (image) => {
            expect(image.width).toBe(2);
            expect(image.height).toBe(3);
        });
    });

    it('should read correct image when width and height are specified async', async () => {
        const settings = new MagickReadSettings({
            width: 2,
            height: 3
        });

        await ImageMagick.read('xc:red', settings, async (image) => {
            expect(image.width).toBe(2);
            expect(image.height).toBe(3);
            await bogusAsyncMethod();
        });
    });

    it('should read correct image when color is specified', () => {
        ImageMagick.read(MagickColors.Lime, 1, 2, (image) => {
            expect(image.width).toBe(1);
            expect(image.height).toBe(2);
            expect(image).toHavePixelWithColor(0, 1, MagickColors.Lime);
        });
    });

    it('should read correct image when color is specified async', async () => {
        await ImageMagick.read(MagickColors.Lime, 1, 2, async (image) => {
            expect(image.width).toBe(1);
            expect(image.height).toBe(2);
            expect(image).toHavePixelWithColor(0, 1, MagickColors.Lime);
            await bogusAsyncMethod();
        });
    });

    it('should throw error when image is returned', () => {
        expect(() => {
            ImageMagick.read('logo:', (image) => {
                return image;
            });
        })
        .toThrow('The result of the function cannot be the instance that has been disposed.');
    });

    it('should throw error when image is returned async', async () => {
        await expect(async () => {
            await ImageMagick.read('logo:', async (image) => {
                await bogusAsyncMethod();
                return image;
            });
        })
        .rejects
        .toThrow('The result of the function cannot be the instance that has been disposed.');
    });

    it('should dispose the image when an async callback throws', async () => {
        let image!: IMagickImage;
        const error = new Error('callback failed');

        await expect(ImageMagick.read('logo:', async (instance) => {
            image = instance;
            await bogusAsyncMethod();
            throw error;
        }))
        .rejects
        .toBe(error);

        expect(() => image.width).toThrow('instance is disposed');
    });
});
