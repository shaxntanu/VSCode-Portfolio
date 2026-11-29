use byte_inference::initialize_environment;
use ort::session::Session;
use std::path::Path;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let model_dir = Path::new("api/_byte_model");
    let environment = initialize_environment()?;

    for filename in ["encoder_model_int8.onnx", "decoder_model_merged_int8.onnx"] {
        let path = model_dir.join(filename);
        let session = Session::builder(&environment)?.commit_from_file(path)?;
        println!("{filename}");
        for input in session.inputs() {
            println!("  input: {} {:?}", input.name(), input.dtype());
        }
        for output in session.outputs() {
            println!("  output: {} {:?}", output.name(), output.dtype());
        }
    }

    Ok(())
}
