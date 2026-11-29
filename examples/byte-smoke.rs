use byte_inference::{
    ByteEngine, ByteModelRequest, generate_batch, is_grounded_generated_response,
    is_valid_generated_response,
};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let request = ByteModelRequest {
        context_id: "education".to_owned(),
        event_id: "route-opened".to_owned(),
        locale: "en".to_owned(),
        project_id: None,
        count: 2,
    };
    let mut engine = ByteEngine::load()?;
    let responses = generate_batch(&mut engine, &request);

    for (variation, response) in responses.iter().enumerate() {
        let valid = is_valid_generated_response(response)
            && is_grounded_generated_response(response, &request);
        println!(
            "response={} valid={} output={}",
            variation + 1,
            valid,
            response
        );
    }

    if responses.is_empty() {
        return Err("the model produced no response that passed the quality gate".into());
    }

    Ok(())
}
