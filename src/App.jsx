import { Box } from "@chakra-ui/react";
import CodeEditor from "./components/CodeEditor";

function App() {
  return (
    <Box minH="100vh" bg="canvas.bg" color="text.primary">
      <CodeEditor />
    </Box>
  );
}

export default App;
