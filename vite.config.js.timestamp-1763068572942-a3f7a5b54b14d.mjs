// vite.config.js
import shopify from "file:///E:/JMC-Source/works/works/Alec/set-active/node_modules/vite-plugin-shopify/dist/index.js";
import { resolve } from "node:path";
import cssnano from "file:///E:/JMC-Source/works/works/Alec/set-active/node_modules/cssnano/src/index.js";
import advancedPreset from "file:///E:/JMC-Source/works/works/Alec/set-active/node_modules/cssnano-preset-advanced/src/index.js";
import basicSsl from "file:///E:/JMC-Source/works/works/Alec/set-active/node_modules/@vitejs/plugin-basic-ssl/dist/index.mjs";
var vite_config_default = {
  css: {
    transformer: "postcss",
    postcss: {
      plugins: [
        cssnano(
          advancedPreset({
            autoprefix: false,
            mergeRules: true,
            discardDuplicates: true,
            reduceIdents: false,
            zindex: false
          })
        )
      ]
    }
  },
  server: {
    secure: false,
    host: "localhost",
    https: true,
    port: 3e3
  },
  publicDir: "public",
  resolve: {
    alias: {
      "@js": resolve("src/scripts"),
      "@scss": resolve("src/styles")
    }
  },
  plugins: [
    basicSsl(),
    shopify({
      themeRoot: "./",
      sourceCodeDir: "src",
      entrypointsDir: "src/entry",
      additionalEntrypoints: [],
      snippetFile: "vite.liquid",
      versionNumbers: true
    })
  ],
  build: {
    sourcemap: true,
    minify: "esbuild",
    cssMinify: "postcss",
    rollupOptions: {
      output: {
        output: {
          manualChunks: {
            "core-chunk": (id) => id.includes("/src/core/"),
            "theme-chunk": (id) => id.includes("/src/theme/"),
            "catalog-chunk": (id) => id.includes("/src/catalog/"),
            "product-chunk": (id) => id.includes("/src/product/"),
            "cart-chunk": (id) => id.includes("/src/cart/"),
            "customer-chunk": (id) => id.includes("/src/customer/")
          }
        }
      }
    }
  }
};
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJFOlxcXFxKTUMtU291cmNlXFxcXHdvcmtzXFxcXHdvcmtzXFxcXEFsZWNcXFxcc2V0LWFjdGl2ZVwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRTpcXFxcSk1DLVNvdXJjZVxcXFx3b3Jrc1xcXFx3b3Jrc1xcXFxBbGVjXFxcXHNldC1hY3RpdmVcXFxcdml0ZS5jb25maWcuanNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0U6L0pNQy1Tb3VyY2Uvd29ya3Mvd29ya3MvQWxlYy9zZXQtYWN0aXZlL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHNob3BpZnkgZnJvbSAndml0ZS1wbHVnaW4tc2hvcGlmeSdcclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ25vZGU6cGF0aCdcclxuaW1wb3J0IGNzc25hbm8gZnJvbSAnY3NzbmFubydcclxuaW1wb3J0IGFkdmFuY2VkUHJlc2V0IGZyb20gJ2Nzc25hbm8tcHJlc2V0LWFkdmFuY2VkJ1xyXG5pbXBvcnQgYmFzaWNTc2wgZnJvbSAnQHZpdGVqcy9wbHVnaW4tYmFzaWMtc3NsJ1xyXG5cclxuZXhwb3J0IGRlZmF1bHQge1xyXG5cdGNzczoge1xyXG5cdFx0dHJhbnNmb3JtZXI6ICdwb3N0Y3NzJyxcclxuXHRcdHBvc3Rjc3M6IHtcclxuXHRcdFx0cGx1Z2luczogW1xyXG5cdFx0XHRcdGNzc25hbm8oXHJcblx0XHRcdFx0XHRhZHZhbmNlZFByZXNldCh7XHJcblx0XHRcdFx0XHRcdGF1dG9wcmVmaXg6IGZhbHNlLFxyXG5cdFx0XHRcdFx0XHRtZXJnZVJ1bGVzOiB0cnVlLFxyXG5cdFx0XHRcdFx0XHRkaXNjYXJkRHVwbGljYXRlczogdHJ1ZSxcclxuXHRcdFx0XHRcdFx0cmVkdWNlSWRlbnRzOiBmYWxzZSxcclxuXHRcdFx0XHRcdFx0emluZGV4OiBmYWxzZSxcclxuXHRcdFx0XHRcdH0pXHJcblx0XHRcdFx0KSxcclxuXHRcdFx0XSxcclxuXHRcdH1cclxuXHR9LFxyXG5cdHNlcnZlcjoge1xyXG5cdFx0c2VjdXJlOiBmYWxzZSxcclxuXHRcdGhvc3Q6ICdsb2NhbGhvc3QnLFxyXG5cdFx0aHR0cHM6IHRydWUsXHJcblx0XHRwb3J0OiAzMDAwLFxyXG5cdH0gLFxyXG5cdHB1YmxpY0RpcjogJ3B1YmxpYycsXHJcblx0cmVzb2x2ZToge1xyXG5cdFx0YWxpYXM6IHtcclxuXHRcdFx0J0Bqcyc6IHJlc29sdmUoJ3NyYy9zY3JpcHRzJyksXHJcblx0XHRcdCdAc2Nzcyc6IHJlc29sdmUoJ3NyYy9zdHlsZXMnKSxcclxuXHRcdH0sXHJcblx0fSxcclxuXHRwbHVnaW5zOiBbXHJcblx0XHRiYXNpY1NzbCgpLFxyXG5cdFx0c2hvcGlmeSh7XHJcblx0XHRcdHRoZW1lUm9vdDogJy4vJyxcclxuXHRcdFx0c291cmNlQ29kZURpcjogJ3NyYycsXHJcblx0XHRcdGVudHJ5cG9pbnRzRGlyOiAnc3JjL2VudHJ5JyxcclxuXHRcdFx0YWRkaXRpb25hbEVudHJ5cG9pbnRzOiBbXSxcclxuXHRcdFx0c25pcHBldEZpbGU6ICd2aXRlLmxpcXVpZCcsXHJcblx0XHRcdHZlcnNpb25OdW1iZXJzOiB0cnVlXHJcblx0XHR9KSxcclxuXHRdLFxyXG5cdGJ1aWxkOiB7XHJcblx0XHRzb3VyY2VtYXA6IHRydWUsXHJcblx0XHRtaW5pZnk6ICdlc2J1aWxkJyxcclxuXHRcdGNzc01pbmlmeTogJ3Bvc3Rjc3MnLFxyXG5cdFx0cm9sbHVwT3B0aW9uczoge1xyXG5cdFx0XHRvdXRwdXQ6IHtcclxuXHRcdFx0XHRvdXRwdXQ6IHtcclxuXHRcdFx0XHRcdG1hbnVhbENodW5rczoge1xyXG5cdFx0XHRcdFx0XHQnY29yZS1jaHVuayc6IChpZCkgPT4gaWQuaW5jbHVkZXMoJy9zcmMvY29yZS8nKSxcclxuXHRcdFx0XHRcdFx0J3RoZW1lLWNodW5rJzogKGlkKSA9PiBpZC5pbmNsdWRlcygnL3NyYy90aGVtZS8nKSxcclxuXHRcdFx0XHRcdFx0J2NhdGFsb2ctY2h1bmsnOiAoaWQpID0+IGlkLmluY2x1ZGVzKCcvc3JjL2NhdGFsb2cvJyksXHJcblx0XHRcdFx0XHRcdCdwcm9kdWN0LWNodW5rJzogKGlkKSA9PiBpZC5pbmNsdWRlcygnL3NyYy9wcm9kdWN0LycpLFxyXG5cdFx0XHRcdFx0XHQnY2FydC1jaHVuayc6IChpZCkgPT4gaWQuaW5jbHVkZXMoJy9zcmMvY2FydC8nKSxcclxuXHRcdFx0XHRcdFx0J2N1c3RvbWVyLWNodW5rJzogKGlkKSA9PiBpZC5pbmNsdWRlcygnL3NyYy9jdXN0b21lci8nKSxcclxuXHRcdFx0XHRcdH0sXHJcblx0XHRcdFx0fVxyXG5cdFx0XHR9XHJcblx0XHR9XHJcblx0fSxcclxufVxyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQXlULE9BQU8sYUFBYTtBQUM3VSxTQUFTLGVBQWU7QUFDeEIsT0FBTyxhQUFhO0FBQ3BCLE9BQU8sb0JBQW9CO0FBQzNCLE9BQU8sY0FBYztBQUVyQixJQUFPLHNCQUFRO0FBQUEsRUFDZCxLQUFLO0FBQUEsSUFDSixhQUFhO0FBQUEsSUFDYixTQUFTO0FBQUEsTUFDUixTQUFTO0FBQUEsUUFDUjtBQUFBLFVBQ0MsZUFBZTtBQUFBLFlBQ2QsWUFBWTtBQUFBLFlBQ1osWUFBWTtBQUFBLFlBQ1osbUJBQW1CO0FBQUEsWUFDbkIsY0FBYztBQUFBLFlBQ2QsUUFBUTtBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0Y7QUFBQSxNQUNEO0FBQUEsSUFDRDtBQUFBLEVBQ0Q7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNQLFFBQVE7QUFBQSxJQUNSLE1BQU07QUFBQSxJQUNOLE9BQU87QUFBQSxJQUNQLE1BQU07QUFBQSxFQUNQO0FBQUEsRUFDQSxXQUFXO0FBQUEsRUFDWCxTQUFTO0FBQUEsSUFDUixPQUFPO0FBQUEsTUFDTixPQUFPLFFBQVEsYUFBYTtBQUFBLE1BQzVCLFNBQVMsUUFBUSxZQUFZO0FBQUEsSUFDOUI7QUFBQSxFQUNEO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxRQUFRO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsTUFDZixnQkFBZ0I7QUFBQSxNQUNoQix1QkFBdUIsQ0FBQztBQUFBLE1BQ3hCLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLElBQ2pCLENBQUM7QUFBQSxFQUNGO0FBQUEsRUFDQSxPQUFPO0FBQUEsSUFDTixXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsSUFDWCxlQUFlO0FBQUEsTUFDZCxRQUFRO0FBQUEsUUFDUCxRQUFRO0FBQUEsVUFDUCxjQUFjO0FBQUEsWUFDYixjQUFjLENBQUMsT0FBTyxHQUFHLFNBQVMsWUFBWTtBQUFBLFlBQzlDLGVBQWUsQ0FBQyxPQUFPLEdBQUcsU0FBUyxhQUFhO0FBQUEsWUFDaEQsaUJBQWlCLENBQUMsT0FBTyxHQUFHLFNBQVMsZUFBZTtBQUFBLFlBQ3BELGlCQUFpQixDQUFDLE9BQU8sR0FBRyxTQUFTLGVBQWU7QUFBQSxZQUNwRCxjQUFjLENBQUMsT0FBTyxHQUFHLFNBQVMsWUFBWTtBQUFBLFlBQzlDLGtCQUFrQixDQUFDLE9BQU8sR0FBRyxTQUFTLGdCQUFnQjtBQUFBLFVBQ3ZEO0FBQUEsUUFDRDtBQUFBLE1BQ0Q7QUFBQSxJQUNEO0FBQUEsRUFDRDtBQUNEOyIsCiAgIm5hbWVzIjogW10KfQo=
