import path from "path";
import { fileURLToPath } from "url";
import { container } from "@rspack/core"


const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isRunningWebpack = !!process.env.WEBPACK;
const isRunningRspack = !!process.env.RSPACK;
if (!isRunningRspack && !isRunningWebpack) {
  throw new Error("Unknown bundler");
}

/**
 * @type {import('webpack').Configuration | import('@rspack/cli').Configuration}
 */
const config = {
  mode: "development",
  devtool: false,
  entry: {
    main: "./src/index",
  },
  plugins: [
    new container.ModuleFederationPluginV1({
			name: "Demo",
			filename: "container-a.js",
			shared: {
				shared: {
					version: false,
					requiredVersion: false,
					singleton: true,
					strictVersion: false,
					version: "0.1.2"
				}
			}
		}),
		function (compiler) {
			compiler.hooks.thisCompilation.tap(
				"ChangeDataRequest",
				(compilation, { normalModuleFactory }) => {
					normalModuleFactory.hooks.beforeResolve.tap(
						"ChangeDataRequest",
						data => {
							if (data.request === "shared") {
                data.request = "./my-shared";
							}
						}
					);
				}
			);
		}
  ],
  output: {
    clean: true,
    path: isRunningWebpack
      ? path.resolve(__dirname, "webpack-dist")
      : path.resolve(__dirname, "rspack-dist"),
    filename: "[name].js",
  },
  experiments: {
    css: true,
  },
};

export default config;
