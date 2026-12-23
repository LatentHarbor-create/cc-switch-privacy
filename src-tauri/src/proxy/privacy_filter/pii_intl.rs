//! Phone and ID numbers outside mainland China (`pii.rs`, from upstream, only
//! knows the mainland formats). Every rule needs a country prefix, separators
//! or a check digit, so that ordinary numbers in code are left alone.

use super::{Kind, Span};
use regex::Regex;
use std::sync::LazyLock;

/// `+886 912 345 678`, `+1 (212) 555-1234`, `+447911123456`
static RE_PHONE_E164: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(concat!(
        r"\+(?:[1-9][0-9]{8,14}",
        r"|[1-9][0-9]{0,2}[ .\-][0-9]{6,12}",
        r"|[1-9][0-9]{0,2}[ .\-]?(?:\([0-9]{1,4}\)[ .\-]?)?[0-9]{1,4}(?:[ .\-][0-9]{2,8}){1,4})",
    ))
    .unwrap()
});
/// Taiwan mobile: `0912345678`, `0912-345-678`
static RE_PHONE_TW: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"09[0-9]{2}[ \-]?[0-9]{3}[ \-]?[0-9]{3}").unwrap());
/// North America: `(212) 555-1234`, `212-555-1234`
static RE_PHONE_US: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?:\([2-9][0-9]{2}\) ?|[2-9][0-9]{2}-)[2-9][0-9]{2}-[0-9]{4}").unwrap()
});
/// Taiwan national ID and resident certificate: `A123456789`
static RE_ID_TW: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"[A-Z][1289][0-9]{8}").unwrap());
/// Hong Kong ID card: `A123456(3)`
static RE_ID_HK: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"[A-Z]{1,2}[0-9]{6}\([0-9A]\)").unwrap());
/// United States Social Security number: `123-45-6789`
static RE_SSN: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"[0-9]{3}-[0-9]{2}-[0-9]{4}").unwrap());

/// Neither neighbour continues the number or word.
fn bounded(b: &[u8], start: usize, end: usize) -> bool {
    let joins = |c: u8| c.is_ascii_alphanumeric() || matches!(c, b'_' | b'-');
    !(start > 0 && joins(b[start - 1]) || end < b.len() && joins(b[end]))
}

fn is_phone_e164(b: &[u8], start: usize, text: &str) -> bool {
    let digits = text.bytes().filter(u8::is_ascii_digit).count();
    if !(9..=15).contains(&digits) {
        return false;
    }
    // A bare "+1700000000" at the start of a line is an added line in a diff.
    let line_start = start == 0 || b[start - 1] == b'\n';
    !line_start || text[1..].bytes().any(|c| !c.is_ascii_digit())
}

/// Letters count as 10 to 35 in the order the registry assigned them.
fn taiwan_letter(letter: u8) -> Option<u32> {
    const ORDER: &[u8] = b"ABCDEFGHJKLMNPQRSTUVXYWZIO";
    ORDER
        .iter()
        .position(|&c| c == letter)
        .map(|index| index as u32 + 10)
}

fn is_taiwan_id(id: &str) -> bool {
    let b = id.as_bytes();
    let Some(letter) = taiwan_letter(b[0]) else {
        return false;
    };
    let digits = b[1..].iter().map(|c| u32::from(c - b'0'));
    let weights = [8, 7, 6, 5, 4, 3, 2, 1, 1];
    let sum = letter / 10
        + letter % 10 * 9
        + digits
            .zip(weights)
            .map(|(digit, weight)| digit * weight)
            .sum::<u32>();
    sum % 10 == 0
}

fn is_hong_kong_id(id: &str) -> bool {
    let b = id.as_bytes();
    let letters = b.iter().take_while(|c| c.is_ascii_uppercase()).count();
    let letter = |c: u8| u32::from(c - b'A') + 10;
    // A single letter is written after a space, which counts as 36.
    let (first, second) = if letters == 2 {
        (letter(b[0]), letter(b[1]))
    } else {
        (36, letter(b[0]))
    };
    let digits: u32 = b[letters..letters + 6]
        .iter()
        .zip([7, 6, 5, 4, 3, 2])
        .map(|(c, weight)| u32::from(c - b'0') * weight)
        .sum();
    let check = match b[letters + 7] {
        b'A' => 10,
        c => u32::from(c - b'0'),
    };
    (first * 9 + second * 8 + digits + check) % 11 == 0
}

/// Areas 000, 666 and 900-999, group 00 and serial 0000 are never issued.
fn is_ssn(ssn: &str) -> bool {
    let (area, group, serial) = (&ssn[..3], &ssn[4..6], &ssn[7..]);
    area != "000" && area != "666" && area < "900" && group != "00" && serial != "0000"
}

pub(super) fn detect(text: &str) -> Vec<Span> {
    let b = text.as_bytes();
    let mut spans = Vec::new();
    let mut scan = |regex: &Regex, kind: Kind, accept: &dyn Fn(usize, &str) -> bool| {
        for m in regex.find_iter(text) {
            if bounded(b, m.start(), m.end()) && accept(m.start(), m.as_str()) {
                spans.push(Span {
                    start: m.start(),
                    end: m.end(),
                    kind,
                });
            }
        }
    };
    if b.contains(&b'+') {
        scan(&RE_PHONE_E164, Kind::Phone, &|start, m| {
            is_phone_e164(b, start, m)
        });
    }
    scan(&RE_PHONE_TW, Kind::Phone, &|_, _| true);
    if b.contains(&b'-') {
        scan(&RE_PHONE_US, Kind::Phone, &|_, _| true);
        scan(&RE_SSN, Kind::IdCard, &|_, m| is_ssn(m));
    }
    scan(&RE_ID_TW, Kind::IdCard, &|_, m| is_taiwan_id(m));
    if b.contains(&b'(') {
        scan(&RE_ID_HK, Kind::IdCard, &|_, m| is_hong_kong_id(m));
    }
    spans
}

#[cfg(test)]
mod tests {
    use super::*;

    fn found(text: &str) -> Vec<(&str, Kind)> {
        super::super::merge_spans(detect(text))
            .into_iter()
            .map(|span| (&text[span.start..span.end], span.kind))
            .collect()
    }

    #[test]
    fn finds_international_phone_numbers() {
        for phone in [
            "+886 912 345 678",
            "+886912345678",
            "+886 912345678",
            "+886-912-345678",
            "+1 (212) 555-1234",
            "+1-212-555-1234",
            "+447911123456",
            "+852 9123 4567",
            "0912-345-678",
            "0912345678",
            "(212) 555-1234",
            "212-555-1234",
        ] {
            let text = format!("call {phone}, thanks");
            assert_eq!(found(&text), [(phone, Kind::Phone)], "{phone}");
        }
    }

    #[test]
    fn finds_ids_with_a_valid_check_digit() {
        for id in ["A123456789", "A800000014", "A123456(3)", "123-45-6789"] {
            let text = format!("ID {id}.");
            assert_eq!(found(&text), [(id, Kind::IdCard)], "{id}");
        }
        for text in [
            "A123456788",
            "A123456(4)",
            "000-45-6789",
            "666-45-6789",
            "900-45-6789",
            "123-00-6789",
            "123-45-0000",
        ] {
            assert!(found(text).is_empty(), "{text}");
        }
    }

    #[test]
    fn leaves_ordinary_numbers_in_code_alone() {
        for text in [
            "createdAt: 1700000000000",
            "port 15721, size 1234567890",
            "+1700000000\n+1700000001",
            "@@ -12,7 +12,9 @@",
            "a+1234",
            "x + 912345678",
            "2026-12-23 10:20:30",
            "sha 0912345678abcdef",
            "id_0912345678",
            "v1.2.3+20261223",
            "550e8400-e29b-41d4-a716-446655440000",
            "SKU-A123456789",
        ] {
            assert!(found(text).is_empty(), "{text}: {:?}", found(text));
        }
    }
}
