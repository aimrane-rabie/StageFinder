import { getConfig } from "../../config/env.js";

let driverPromise = null;
let driverSignature = "";

const createDriver = async (config) => {
  if (config.storageDriver === "s3") {
    const { createS3Driver } = await import("./s3Driver.js");
    return createS3Driver(config);
  }

  const { createLocalDriver } = await import("./localDriver.js");
  return createLocalDriver(config);
};

export const getStorage = () => {
  const config = getConfig();
  const signature = `${config.storageDriver}:${config.uploadDir}:${config.s3.bucket}`;

  if (!driverPromise || signature !== driverSignature) {
    driverSignature = signature;
    driverPromise = createDriver(config).catch((error) => {
      driverPromise = null;
      driverSignature = "";
      throw error;
    });
  }

  return driverPromise;
};
