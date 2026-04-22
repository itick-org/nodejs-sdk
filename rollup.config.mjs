import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import nodeResolve from '@rollup/plugin-node-resolve';

export default {
    input: 'src/index.ts',
    external: ['ws', '@types'],
    plugins: [
        nodeResolve({
            preferBuiltins: true,
            extensions: ['.ts', '.js', '.json']
        }),
        typescript({
            tsconfig: false,
            compilerOptions: {
                module: 'es2020',
                target: 'es2020'
            }
        }),
        commonjs()
    ],
    output: [
        { 
            file: 'index.js', 
            format: 'cjs',
            exports: 'named'
        },
        { 
            file: 'index.esm.js', 
            format: 'es'
        }
    ],
};