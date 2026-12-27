/*
  Copyright Dirk Lemstra https://github.com/dlemstra/magick-wasm.
  Licensed under the Apache License, Version 2.0.
*/

import { ColorSpace } from '@src/enums/color-space';
import { ColorProfileReader } from '@src/profiles/color/color-profile-reader';
import { TestFiles } from '@test/test-files';

function writeLong(data: Uint8Array, offset: number, value: number): void {
    data[offset] = (value >>> 24) & 0xff;
    data[offset + 1] = (value >>> 16) & 0xff;
    data[offset + 2] = (value >>> 8) & 0xff;
    data[offset + 3] = value & 0xff;
}

describe('ColorProfile#properties', () => {
    it('should respect the declared text tag length', () => {
        const data = new Uint8Array(161);
        data.set([0x52, 0x47, 0x42, 0x20], 16);
        writeLong(data, 128, 1);
        writeLong(data, 132, 0x63707274);
        writeLong(data, 136, 144);
        writeLong(data, 140, 17);
        data.set([0x74, 0x65, 0x78, 0x74], 144);
        data.set([0, 0, 0, 0], 148);
        data.set([0x43, 0x6f, 0x70, 0x79, 0x72, 0x69, 0x67, 0x68, 0x74], 152);

        const profile = ColorProfileReader.read(data);

        expect(profile.copyright).toBe('Copyright');
    });

    it('should reject text tags shorter than their header', () => {
        const data = new Uint8Array(152);
        data.set([0x52, 0x47, 0x42, 0x20], 16);
        writeLong(data, 128, 1);
        writeLong(data, 132, 0x63707274);
        writeLong(data, 136, 144);
        writeLong(data, 140, 7);
        data.set([0x74, 0x65, 0x78, 0x74], 144);
        data.set([0, 0, 0], 148);

        const profile = ColorProfileReader.read(data);

        expect(profile.copyright).toBeNull();
    });

    it('should return the correct values for an sRGB profile', () => {
        const colorProfile = TestFiles.Profiles.Color.SRGB.load();

        expect(colorProfile.name).toBe('icc');
        expect(colorProfile.data.length).toBe(3144);
        expect(colorProfile.colorSpace).toBe(ColorSpace.sRGB);
        expect(colorProfile.copyright).toBe('Copyright (c) 1998 Hewlett-Packard Company');
        expect(colorProfile.description).toBe('sRGB IEC61966-2.1');
        expect(colorProfile.manufacturer).toBe('IEC http://www.iec.ch');
        expect(colorProfile.model).toBe('IEC 61966-2.1 Default RGB colour space - sRGB');
    });

    it('should return the correct values for an CMYK profile', () => {
        const colorProfile = TestFiles.Profiles.Color.USWebCoatedSWOP.load();

        expect(colorProfile.name).toBe('icc');
        expect(colorProfile.data.length).toBe(557168);
        expect(colorProfile.colorSpace).toBe(ColorSpace.CMYK);
        expect(colorProfile.copyright).toBe('Copyright 2000 Adobe Systems, Inc.');
        expect(colorProfile.description).toBe('U.S. Web Coated (SWOP) v2');
        expect(colorProfile.manufacturer).toBeNull();
        expect(colorProfile.model).toBeNull();
    });
});
