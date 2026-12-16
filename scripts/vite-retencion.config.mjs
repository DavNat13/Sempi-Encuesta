// Config de vite-node para el script de retención: permite la condición react-server, para que
// server-only cargue en Node (el adaptador real es solo servidor).
const configuracion = { resolve: { conditions: ["react-server"] }, ssr: { resolve: { conditions: ["react-server"] } } };
export default configuracion;
