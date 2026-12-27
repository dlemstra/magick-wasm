/*
  Copyright Dirk Lemstra https://github.com/dlemstra/magick-wasm.
  Licensed under the Apache License, Version 2.0.
*/

import { EndianReader } from '@src/profiles/endian-reader';

describe('EndianReader', () => {
    it('should allow seek and skip to reach the end of the data', () => {
        const reader = new EndianReader(new Uint8Array([0, 0, 0, 0]));

        expect(reader.seek(4)).toBeTruthy();
        expect(reader.index).toBe(4);

        reader.seek(0);
        expect(reader.skip(4)).toBeTruthy();
        expect(reader.index).toBe(4);
    });

    it('should reject seek and skip beyond the end of the data', () => {
        const reader = new EndianReader(new Uint8Array([0, 0, 0, 0]));

        expect(reader.seek(5)).toBeFalsy();
        expect(reader.skip(5)).toBeFalsy();
    });
});
