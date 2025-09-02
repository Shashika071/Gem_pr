import swaggerAutogen from "swagger-autogen";

const doc = {
  info: { title: "Ceylon API", description: "Auto-generated Swagger docs" },
  host: "localhost:8000/api",
  schemes: ["http"],
  securityDefinitions: {
    bearerAuth: {
      type: "apiKey",
      name: "token",
      in: "header",
    },
  },
};

const outputFile = "./swagger-output.json";
const endpointsFiles = [
  "./routers/adminRoutes.js",
  "./routers/categoryRoutes.js",
  "./routers/productRoutes.js",
    "./routers/authRoutes.js",
];


swaggerAutogen()(outputFile, endpointsFiles, doc);
