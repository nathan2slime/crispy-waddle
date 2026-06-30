use actix_web::HttpRequest;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Language {
    En,
    PtBr,
}

pub fn request_language(request: &HttpRequest) -> Language {
    let Some(header_value) = request.headers().get("Accept-Language") else {
        return Language::En;
    };
    let Ok(raw_header) = header_value.to_str() else {
        return Language::En;
    };

    raw_header
        .split(',')
        .map(|language| language.split(';').next().unwrap_or_default().trim())
        .find_map(|language| {
            if language.eq_ignore_ascii_case("pt-br") || language.eq_ignore_ascii_case("pt") {
                Some(Language::PtBr)
            } else if language.eq_ignore_ascii_case("en")
                || language.to_ascii_lowercase().starts_with("en-")
            {
                Some(Language::En)
            } else {
                None
            }
        })
        .unwrap_or(Language::En)
}

pub fn localize_message(message: impl AsRef<str>, language: Language) -> String {
    let message = message.as_ref();

    if language == Language::En {
        return message.to_owned();
    }

    match message {
        "authentication is required" => "autenticação é obrigatória".to_owned(),
        "authentication service failed" => "o serviço de autenticação falhou".to_owned(),
        "color must be a #RRGGBB hex value" => {
            "a cor deve ser um valor hexadecimal #RRGGBB".to_owned()
        }
        "description must be at most 5000 characters" => {
            "a descrição deve ter no máximo 5000 caracteres".to_owned()
        }
        "email is already registered" => "este e-mail já está cadastrado".to_owned(),
        "email must be a valid email address" => "o e-mail deve ser um endereço válido".to_owned(),
        "email must not be empty" => "o e-mail não pode ficar vazio".to_owned(),
        "failed to create session" => "falha ao criar sessão".to_owned(),
        "invalid email or password" => "e-mail ou senha inválidos".to_owned(),
        "logged out" => "sessão encerrada".to_owned(),
        "name must not be empty" => "o nome não pode ficar vazio".to_owned(),
        "name must be at most 120 characters" => {
            "o nome deve ter no máximo 120 caracteres".to_owned()
        }
        "password must be at least 8 characters" => {
            "a senha deve ter pelo menos 8 caracteres".to_owned()
        }
        "password must not be empty" => "a senha não pode ficar vazia".to_owned(),
        "startDate must be before or equal to endDate" => {
            "startDate deve ser anterior ou igual a endDate".to_owned()
        }
        "status must be pending, in_progress, completed, or canceled" => {
            "o status deve ser pending, in_progress, completed ou canceled".to_owned()
        }
        "task service failed" => "o serviço de tarefas falhou".to_owned(),
        "task was not found" => "tarefa não encontrada".to_owned(),
        "title must be at most 40 characters" => {
            "o título deve ter no máximo 40 caracteres".to_owned()
        }
        "title must not be empty" => "o título não pode ficar vazio".to_owned(),
        other if other.ends_with(" must use YYYY-MM-DD format") => {
            let field = other.trim_end_matches(" must use YYYY-MM-DD format");
            format!("{field} deve usar o formato YYYY-MM-DD")
        }
        other => other.to_owned(),
    }
}
