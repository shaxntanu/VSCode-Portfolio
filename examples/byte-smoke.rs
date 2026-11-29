use byte_inference::{
    ByteEngine, ByteModelRequest, build_prompt, is_grounded_generated_response,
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
    let mut accepted = 0;
    for variation in 0..request.count {
        let response =
            engine.generate(&build_prompt(&request, variation).ok_or("invalid context")?)?;
        let valid = is_valid_generated_response(&response)
            && is_grounded_generated_response(&response, &request);
        accepted += usize::from(valid);
        println!(
            "response={} valid={} output={}",
            variation + 1,
            valid,
            response
        );
    }

    if accepted == 0 {
        return Err("the model produced no response that passed the quality gate".into());
    }

    Ok(())
}
